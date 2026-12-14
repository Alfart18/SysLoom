const { execFile, spawn } = require('child_process');
const crypto = require('crypto');
const os = require('os');
const cache = require('./cache');

const TTL_APPS = 60 * 1000; // 60 segundos

/**
 * Mapa en memoria de ID opaco -> comando oficial de desinstalación leído del SO.
 * Por seguridad, el cliente NUNCA envía comandos de desinstalación; solo envía `id`.
 */
const uninstallRegistry = new Map();

function makeAppId(name, publisher, version, scope) {
  return crypto
    .createHash('sha256')
    .update(`${name}|${publisher}|${version}|${scope}`)
    .digest('hex')
    .slice(0, 16);
}

function formatInstallDate(raw) {
  if (!raw) return 'N/D';
  const s = String(raw).trim();
  if (/^\d{8}$/.test(s)) {
    return `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}`;
  }
  return s;
}

function listWindowsApps() {
  const psScript = `
    $ErrorActionPreference = 'SilentlyContinue'
    $paths = @(
      @{ Path = 'HKLM:\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\*'; Scope = 'Sistema (64-bit)' },
      @{ Path = 'HKLM:\\SOFTWARE\\WOW6432Node\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\*'; Scope = 'Sistema (32-bit)' },
      @{ Path = 'HKCU:\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\*'; Scope = 'Usuario' }
    )
    $results = foreach ($entry in $paths) {
      Get-ItemProperty $entry.Path | Where-Object {
        $_.DisplayName -and ($_.SystemComponent -ne 1) -and (-not $_.ReleaseType)
      } | ForEach-Object {
        [PSCustomObject]@{
          name            = ($_.DisplayName -as [string]).Trim()
          version         = ($_.DisplayVersion -as [string])
          publisher       = ($_.Publisher -as [string])
          installDate     = ($_.InstallDate -as [string])
          estimatedSizeKB = $_.EstimatedSize
          uninstallString = ($_.UninstallString -as [string])
          scope           = $entry.Scope
        }
      }
    }
    $results | ConvertTo-Json -Depth 2 -Compress
  `;

  return new Promise((resolve, reject) => {
    execFile(
      'powershell.exe',
      ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-Command', psScript],
      { maxBuffer: 15 * 1024 * 1024, timeout: 25000 },
      (err, stdout) => {
        if (err) return reject(err);
        const trimmed = (stdout || '').trim();
        if (!trimmed) return resolve([]);
        try {
          const parsed = JSON.parse(trimmed);
          const arr = Array.isArray(parsed) ? parsed : [parsed];
          resolve(arr);
        } catch (parseErr) {
          reject(parseErr);
        }
      }
    );
  });
}

function listLinuxApps() {
  return new Promise((resolve) => {
    execFile(
      'dpkg-query',
      ['-W', '-f=${Package}\t${Version}\t${Installed-Size}\t${Maintainer}\n'],
      { maxBuffer: 15 * 1024 * 1024, timeout: 15000 },
      (err, stdout) => {
        if (err || !stdout) return resolve([]);
        const lines = stdout.trim().split('\n').filter(Boolean);
        const apps = lines.map((line) => {
          const [name, version, sizeKB, publisher] = line.split('\t');
          return {
            name: (name || '').trim(),
            version: (version || '').trim(),
            publisher: (publisher || '').trim(),
            installDate: '',
            estimatedSizeKB: Number(sizeKB) || 0,
            uninstallString: '',
            scope: 'Sistema (dpkg)',
          };
        });
        resolve(apps);
      }
    );
  });
}

function listMacApps() {
  return new Promise((resolve) => {
    execFile('ls', ['/Applications'], { timeout: 10000 }, (err, stdout) => {
      if (err || !stdout) return resolve([]);
      const apps = stdout
        .split('\n')
        .filter((f) => f.endsWith('.app'))
        .map((f) => ({
          name: f.replace(/\.app$/, ''),
          version: '',
          publisher: 'macOS Application',
          installDate: '',
          estimatedSizeKB: 0,
          uninstallString: '',
          scope: '/Applications',
        }));
      resolve(apps);
    });
  });
}

/**
 * Parsea un UninstallString de Windows en ejecutable + argumentos sin usar shell inseguro.
 */
function parseWindowsUninstallCommand(rawCmd) {
  const cmd = String(rawCmd || '').trim();
  if (!cmd) return null;

  // Caso MSI (MsiExec.exe /I{GUID} o /X{GUID}) -> forzar /X para desinstalar
  const msiMatch = cmd.match(/msiexec(?:\.exe)?\s+(.*)/i);
  if (msiMatch) {
    let argsStr = msiMatch[1].trim();
    argsStr = argsStr.replace(/\/I(\{[^}]+\})/i, '/X$1');
    const args = argsStr.match(/(?:[^\s"]+|"[^"]*")+/g) || [];
    return {
      executable: 'msiexec.exe',
      args: args.map((a) => a.replace(/^"|"$/g, '')),
    };
  }

  // Caso ruta entre comillas: "C:\Program Files\App\unins000.exe" /arg1
  if (cmd.startsWith('"')) {
    const endQuote = cmd.indexOf('"', 1);
    if (endQuote > 1) {
      const executable = cmd.slice(1, endQuote);
      const rest = cmd.slice(endQuote + 1).trim();
      const args = rest ? (rest.match(/(?:[^\s"]+|"[^"]*")+/g) || []).map((a) => a.replace(/^"|"$/g, '')) : [];
      return { executable, args };
    }
  }

  // Caso ejecutable .exe sin comillas (puede contener espacios antes de .exe)
  const exeMatch = cmd.match(/^(.+?\.exe)(?:\s+(.*))?$/i);
  if (exeMatch) {
    const executable = exeMatch[1].trim();
    const rest = (exeMatch[2] || '').trim();
    const args = rest ? (rest.match(/(?:[^\s"]+|"[^"]*")+/g) || []).map((a) => a.replace(/^"|"$/g, '')) : [];
    return { executable, args };
  }

  return null;
}

async function getInstalledApps(refresh = false) {
  return cache.getOrLoad(
    'installedApps',
    TTL_APPS,
    async () => {
      const platform = os.platform();
      let rawApps = [];
      if (platform === 'win32') {
        rawApps = await listWindowsApps();
      } else if (platform === 'linux') {
        rawApps = await listLinuxApps();
      } else if (platform === 'darwin') {
        rawApps = await listMacApps();
      }

      uninstallRegistry.clear();
      const seen = new Set();
      const normalized = [];

      for (const app of rawApps) {
        const name = (app.name || '').trim();
        if (!name) continue;
        const version = (app.version || '').trim() || 'N/D';
        const publisher = (app.publisher || '').trim() || 'Desconocido';
        const scope = app.scope || 'Sistema';

        const dedupeKey = `${name.toLowerCase()}|${version.toLowerCase()}`;
        if (seen.has(dedupeKey)) continue;
        seen.add(dedupeKey);

        const id = makeAppId(name, publisher, version, scope);
        const parsedUninstall =
          platform === 'win32' ? parseWindowsUninstallCommand(app.uninstallString) : null;

        if (parsedUninstall) {
          uninstallRegistry.set(id, {
            name,
            ...parsedUninstall,
          });
        }

        const sizeKB = Number(app.estimatedSizeKB) || 0;
        normalized.push({
          id,
          name,
          version,
          publisher,
          installDate: formatInstallDate(app.installDate),
          sizeMB: sizeKB > 0 ? Number((sizeKB / 1024).toFixed(1)) : null,
          scope,
          canUninstall: Boolean(parsedUninstall),
        });
      }

      normalized.sort((a, b) => a.name.localeCompare(b.name, 'es'));
      return {
        platform,
        total: normalized.length,
        apps: normalized,
      };
    },
    refresh
  );
}

/**
 * Lanza el desinstalador oficial del programa seleccionado (en ventana separada, con confirmación del usuario).
 */
async function launchUninstaller(appId) {
  if (!appId || typeof appId !== 'string') {
    const err = new Error('ID de programa inválido.');
    err.status = 400;
    throw err;
  }

  if (uninstallRegistry.size === 0) {
    await getInstalledApps(true);
  }

  const entry = uninstallRegistry.get(appId);
  if (!entry) {
    const err = new Error('Programa no encontrado o sin desinstalador oficial disponible.');
    err.status = 404;
    throw err;
  }

  const child = spawn(entry.executable, entry.args, {
    detached: true,
    stdio: 'ignore',
    windowsHide: false,
  });
  child.unref();

  // Invalidar caché para que al refrescar refleje el cambio tras desinstalar
  cache.invalidate('installedApps');

  return {
    launched: true,
    name: entry.name,
    message: `Se inició el desinstalador oficial de "${entry.name}". Sigue las instrucciones en la ventana del asistente.`,
  };
}

module.exports = {
  getInstalledApps,
  launchUninstaller,
};
