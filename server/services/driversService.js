const { execFile, spawn } = require('child_process');
const os = require('os');
const cache = require('./cache');

const TTL_DRIVERS = 2 * 60 * 1000;
const TTL_UPDATES = 2 * 60 * 1000;

// Mapa de IDs permitidos para winget upgrade (solo paquetes detectados por el servidor)
const allowedWingetIds = new Set();

function runPowerShell(script, timeout = 25000) {
  return new Promise((resolve, reject) => {
    execFile(
      'powershell.exe',
      ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-Command', script],
      { maxBuffer: 15 * 1024 * 1024, timeout },
      (err, stdout, stderr) => {
        if (err) return reject(new Error(stderr || err.message));
        resolve((stdout || '').trim());
      }
    );
  });
}

function parseWmiDate(raw) {
  if (!raw) return null;
  const s = String(raw);
  // Caso ISO o /Date(ms)/
  const msMatch = s.match(/\/Date\((\d+)\)\//);
  if (msMatch) {
    const d = new Date(Number(msMatch[1]));
    return Number.isNaN(d.getTime()) ? null : d;
  }
  const d = new Date(s);
  return Number.isNaN(d.getTime()) ? null : d;
}

async function getSystemDrivers(refresh = false) {
  return cache.getOrLoad(
    'drivers',
    TTL_DRIVERS,
    async () => {
      if (os.platform() !== 'win32') {
        return {
          platform: os.platform(),
          total: 0,
          outdatedCount: 0,
          unsignedCount: 0,
          drivers: [],
        };
      }

      const script = `
        $ErrorActionPreference = 'SilentlyContinue'
        Get-CimInstance Win32_PnPSignedDriver |
          Where-Object { $_.DeviceName -and $_.DriverVersion } |
          Select-Object DeviceName, DeviceClass, Manufacturer, DriverVersion, DriverDate, IsSigned |
          ConvertTo-Json -Depth 2 -Compress
      `;

      const out = await runPowerShell(script, 25000);
      if (!out) {
        return { platform: 'win32', total: 0, outdatedCount: 0, unsignedCount: 0, drivers: [] };
      }

      const parsed = JSON.parse(out);
      const raw = Array.isArray(parsed) ? parsed : [parsed];
      const now = Date.now();
      const threeYearsMs = 3 * 365 * 24 * 60 * 60 * 1000;

      const seen = new Set();
      const drivers = [];

      for (const d of raw) {
        const name = String(d.DeviceName || '').trim();
        if (!name) continue;
        const key = `${name.toLowerCase()}|${d.DriverVersion}`;
        if (seen.has(key)) continue;
        seen.add(key);

        const dateObj = parseWmiDate(d.DriverDate);
        const dateStr = dateObj ? dateObj.toISOString().slice(0, 10) : 'N/D';
        const ageYears = dateObj ? Number(((now - dateObj.getTime()) / (365.25 * 86400000)).toFixed(1)) : null;
        const isOld = dateObj ? now - dateObj.getTime() > threeYearsMs : false;

        drivers.push({
          deviceName: name,
          deviceClass: String(d.DeviceClass || 'Otros').trim(),
          manufacturer: String(d.Manufacturer || 'Desconocido').trim(),
          version: String(d.DriverVersion || 'N/D').trim(),
          date: dateStr,
          ageYears,
          isOld,
          isSigned: d.IsSigned !== false,
        });
      }

      drivers.sort((a, b) => a.deviceClass.localeCompare(b.deviceClass) || a.deviceName.localeCompare(b.deviceName));

      return {
        platform: 'win32',
        total: drivers.length,
        outdatedCount: drivers.filter((d) => d.isOld).length,
        unsignedCount: drivers.filter((d) => !d.isSigned).length,
        drivers,
      };
    },
    refresh
  );
}

/**
 * Consulta actualizaciones disponibles de software vía winget (Windows Package Manager).
 */
async function getAvailableUpdates(refresh = false) {
  return cache.getOrLoad(
    'wingetUpdates',
    TTL_UPDATES,
    async () => {
      allowedWingetIds.clear();
      if (os.platform() !== 'win32') {
        return { supported: false, total: 0, updates: [] };
      }

      return new Promise((resolve) => {
        execFile(
          'winget',
          ['upgrade', '--accept-source-agreements', '--disable-interactivity'],
          { maxBuffer: 5 * 1024 * 1024, timeout: 30000 },
          (err, stdout) => {
            if (err && !stdout) {
              return resolve({ supported: false, total: 0, updates: [] });
            }
            const lines = String(stdout || '').split(/\r?\n/);
            const sepIdx = lines.findIndex((l) => /^-{10,}/.test(l.trim()));
            if (sepIdx === -1) {
              return resolve({ supported: true, total: 0, updates: [] });
            }

            const updates = [];
            for (let i = sepIdx + 1; i < lines.length; i++) {
              const line = lines[i].trim();
              if (!line || /^\d+\s+upgrade/i.test(line) || /^\d+\s+actualizaci/i.test(line)) continue;
              // Separar por 2+ espacios (formato tabular de winget)
              const cols = line.split(/\s{2,}/);
              if (cols.length >= 4) {
                const [name, id, currentVersion, availableVersion, source] = cols;
                if (!id || !availableVersion || id.includes(' ')) continue;
                allowedWingetIds.add(id);
                updates.push({
                  name: name.trim(),
                  id: id.trim(),
                  currentVersion: currentVersion.trim(),
                  availableVersion: availableVersion.trim(),
                  source: (source || 'winget').trim(),
                });
              }
            }

            resolve({
              supported: true,
              total: updates.length,
              updates,
            });
          }
        );
      });
    },
    refresh
  );
}

async function upgradePackage(packageId) {
  if (os.platform() !== 'win32') {
    const err = new Error('winget solo está disponible en Windows.');
    err.status = 501;
    throw err;
  }

  if (allowedWingetIds.size === 0) {
    await getAvailableUpdates(true);
  }

  if (!allowedWingetIds.has(packageId)) {
    const err = new Error('Paquete no autorizado o no encontrado en la lista de actualizaciones disponibles.');
    err.status = 400;
    throw err;
  }

  return new Promise((resolve, reject) => {
    execFile(
      'winget',
      [
        'upgrade',
        '--id',
        packageId,
        '--exact',
        '--accept-package-agreements',
        '--accept-source-agreements',
      ],
      { maxBuffer: 5 * 1024 * 1024, timeout: 180000 },
      (err, stdout) => {
        cache.invalidate('wingetUpdates');
        cache.invalidate('installedApps');
        if (err) {
          return reject(
            new Error(
              `No se pudo completar la actualización automática de "${packageId}". Puede requerir permisos de administrador o que la aplicación esté cerrada.`
            )
          );
        }
        resolve({
          success: true,
          id: packageId,
          message: `Actualización de "${packageId}" ejecutada correctamente.`,
          output: String(stdout || '').slice(-600),
        });
      }
    );
  });
}

function openWindowsSystemTool(tool) {
  if (os.platform() !== 'win32') {
    const err = new Error('Esta acción es exclusiva de Windows.');
    err.status = 501;
    throw err;
  }

  const allowedTools = {
    windows_update: {
      exe: 'cmd.exe',
      args: ['/c', 'start', '', 'ms-settings:windowsupdate-optionalupdates'],
      label: 'Windows Update (Controladores opcionales)',
    },
    device_manager: {
      exe: 'cmd.exe',
      args: ['/c', 'start', '', 'devmgmt.msc'],
      label: 'Administrador de Dispositivos',
    },
  };

  const target = allowedTools[tool];
  if (!target) {
    const err = new Error('Herramienta solicitada no permitida.');
    err.status = 400;
    throw err;
  }

  const child = spawn(target.exe, target.args, {
    detached: true,
    stdio: 'ignore',
    windowsHide: true,
  });
  child.unref();

  return {
    success: true,
    message: `Se abrió "${target.label}" en tu sistema.`,
  };
}

module.exports = {
  getSystemDrivers,
  getAvailableUpdates,
  upgradePackage,
  openWindowsSystemTool,
};
