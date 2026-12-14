const { execFile, spawn } = require('child_process');
const os = require('os');
const si = require('systeminformation');

const PROTECTED_NAMES = new Set([
  'system',
  'idle',
  'system idle process',
  'registry',
  'smss.exe',
  'csrss.exe',
  'wininit.exe',
  'services.exe',
  'lsass.exe',
  'winlogon.exe',
  'svchost.exe',
  'dwm.exe',
  'fontdrvhost.exe',
  'memory compression',
  'init',
  'systemd',
  'kernel_task',
  'launchd',
]);

function validatePid(pid) {
  const num = Number(pid);
  if (!Number.isInteger(num) || num <= 4) {
    const err = new Error('PID inválido o protegido del sistema.');
    err.status = 400;
    throw err;
  }
  if (num === process.pid) {
    const err = new Error('No puedes detener el propio proceso de SysLoom desde aquí.');
    err.status = 400;
    throw err;
  }
  return num;
}

function getProcessInfoWindows(pid) {
  const script = `
    $p = Get-CimInstance Win32_Process -Filter "ProcessId = ${pid}"
    if ($null -eq $p) { exit 0 }
    [PSCustomObject]@{
      pid = $p.ProcessId
      name = $p.Name
      executablePath = $p.ExecutablePath
      commandLine = $p.CommandLine
    } | ConvertTo-Json -Compress
  `;
  return new Promise((resolve, reject) => {
    execFile(
      'powershell.exe',
      ['-NoProfile', '-NonInteractive', '-Command', script],
      { timeout: 10000 },
      (err, stdout) => {
        if (err) return reject(err);
        const out = (stdout || '').trim();
        if (!out) return resolve(null);
        try {
          resolve(JSON.parse(out));
        } catch (e) {
          reject(e);
        }
      }
    );
  });
}

async function getProcessMeta(pid) {
  if (os.platform() === 'win32') {
    return getProcessInfoWindows(pid);
  }
  const procs = await si.processes();
  const found = (procs.list || []).find((p) => p.pid === pid);
  if (!found) return null;
  return {
    pid: found.pid,
    name: found.name,
    executablePath: found.path || found.command || '',
    commandLine: found.command || '',
  };
}

function assertNotProtected(info) {
  if (!info) {
    const err = new Error('Proceso no encontrado (puede que ya haya finalizado).');
    err.status = 404;
    throw err;
  }
  const lower = String(info.name || '').toLowerCase();
  if (PROTECTED_NAMES.has(lower)) {
    const err = new Error(`El proceso "${info.name}" es crítico del sistema operativo y está protegido.`);
    err.status = 403;
    throw err;
  }
}

async function killProcess(pid) {
  const safePid = validatePid(pid);
  const info = await getProcessMeta(safePid);
  assertNotProtected(info);

  try {
    process.kill(safePid, 'SIGTERM');
  } catch (err) {
    if (os.platform() === 'win32') {
      await new Promise((resolve, reject) => {
        execFile('taskkill.exe', ['/PID', String(safePid), '/T', '/F'], { timeout: 10000 }, (e) =>
          e ? reject(new Error('No se pudo detener el proceso (puede requerir permisos de administrador).')) : resolve()
        );
      });
    } else {
      throw new Error(`No se pudo detener el proceso: ${err.message}`);
    }
  }

  return {
    success: true,
    pid: safePid,
    name: info.name,
    message: `Proceso "${info.name}" (PID ${safePid}) detenido correctamente.`,
  };
}

async function restartProcess(pid) {
  const safePid = validatePid(pid);
  const info = await getProcessMeta(safePid);
  assertNotProtected(info);

  if (!info.executablePath) {
    const err = new Error(
      `No se pudo obtener la ruta del ejecutable para "${info.name}" (puede requerir permisos elevados).`
    );
    err.status = 400;
    throw err;
  }

  await killProcess(safePid);

  // Pequeña espera para liberar bloqueos antes de relanzar
  await new Promise((r) => setTimeout(r, 600));

  const child = spawn(info.executablePath, [], {
    detached: true,
    stdio: 'ignore',
    windowsHide: false,
  });
  child.unref();

  return {
    success: true,
    previousPid: safePid,
    newPid: child.pid || null,
    name: info.name,
    message: `Proceso "${info.name}" reiniciado correctamente.`,
  };
}

async function getOpenPorts() {
  const [conns, procs] = await Promise.all([
    si.networkConnections().catch(() => []),
    si.processes().catch(() => ({ list: [] })),
  ]);

  const pidMap = new Map();
  for (const p of procs.list || []) {
    pidMap.set(p.pid, p.name);
  }

  const seen = new Set();
  const ports = [];

  for (const c of conns || []) {
    const port = Number(c.localPort);
    if (!port) continue;
    const state = String(c.state || '').toUpperCase();
    const proto = String(c.protocol || 'tcp').toUpperCase();
    const pid = Number(c.pid) || 0;
    const key = `${proto}|${c.localAddress}|${port}|${state}|${pid}`;
    if (seen.has(key)) continue;
    seen.add(key);

    const processName = c.process || pidMap.get(pid) || (pid === 4 ? 'System' : 'Desconocido');
    const isProtected =
      pid <= 4 || pid === process.pid || PROTECTED_NAMES.has(String(processName).toLowerCase());

    ports.push({
      protocol: proto,
      localAddress: c.localAddress || '0.0.0.0',
      localPort: port,
      peerAddress: c.peerAddress || '',
      peerPort: c.peerPort || '',
      state: state || 'UNKNOWN',
      pid,
      processName,
      canKill: !isProtected,
    });
  }

  // Priorizar puertos en escucha (LISTEN) y ordenar por número de puerto
  ports.sort((a, b) => {
    const aListen = a.state === 'LISTEN' ? 0 : 1;
    const bListen = b.state === 'LISTEN' ? 0 : 1;
    if (aListen !== bListen) return aListen - bListen;
    return a.localPort - b.localPort;
  });

  return {
    total: ports.length,
    listening: ports.filter((p) => p.state === 'LISTEN').length,
    ports,
  };
}

module.exports = {
  killProcess,
  restartProcess,
  getOpenPorts,
};
