const { execFile } = require('child_process');
const crypto = require('crypto');
const os = require('os');

/**
 * Mapa en memoria de IDs opacos -> entradas de inicio del SO.
 * Garantiza que el cliente solo pueda alternar entradas reales y válidas.
 */
const startupRegistry = new Map();

function makeId(scope, name) {
  return crypto.createHash('sha256').update(`${scope}|${name}`).digest('hex').slice(0, 14);
}

function runPowerShell(script) {
  return new Promise((resolve, reject) => {
    execFile(
      'powershell.exe',
      ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-Command', script],
      { maxBuffer: 5 * 1024 * 1024, timeout: 15000 },
      (err, stdout, stderr) => {
        if (err) return reject(new Error(stderr || err.message));
        resolve((stdout || '').trim());
      }
    );
  });
}

async function listWindowsStartup() {
  const script = `
    $ErrorActionPreference = 'SilentlyContinue'
    $items = @()

    function Read-RegRun($regPath, $scope, $enabled, $canToggle) {
      if (-not (Test-Path $regPath)) { return @() }
      $props = Get-ItemProperty -Path $regPath
      $out = @()
      foreach ($p in $props.PSObject.Properties) {
        if ($p.Name -in @('PSPath','PSParentPath','PSChildName','PSDrive','PSProvider')) { continue }
        $out += [PSCustomObject]@{
          name = $p.Name
          command = [string]$p.Value
          scope = $scope
          enabled = $enabled
          canToggle = $canToggle
        }
      }
      return $out
    }

    $items += Read-RegRun 'HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\Run' 'Usuario (HKCU)' $true $true
    $items += Read-RegRun 'HKCU:\\Software\\SysLoom\\DisabledRun' 'Usuario (HKCU)' $false $true
    $items += Read-RegRun 'HKLM:\\Software\\Microsoft\\Windows\\CurrentVersion\\Run' 'Sistema (HKLM)' $true $false
    $items += Read-RegRun 'HKLM:\\Software\\WOW6432Node\\Microsoft\\Windows\\CurrentVersion\\Run' 'Sistema 32-bit (HKLM)' $true $false

    $items | ConvertTo-Json -Depth 2 -Compress
  `;

  const out = await runPowerShell(script);
  if (!out) return [];
  const parsed = JSON.parse(out);
  return Array.isArray(parsed) ? parsed : [parsed];
}

async function getStartupApps() {
  const platform = os.platform();
  startupRegistry.clear();

  let raw = [];
  if (platform === 'win32') {
    raw = await listWindowsStartup();
  }

  const apps = raw.map((item) => {
    const id = makeId(item.scope, item.name);
    startupRegistry.set(id, item);
    return {
      id,
      name: item.name,
      command: item.command,
      scope: item.scope,
      enabled: Boolean(item.enabled),
      canToggle: Boolean(item.canToggle),
    };
  });

  apps.sort((a, b) => Number(b.enabled) - Number(a.enabled) || a.name.localeCompare(b.name, 'es'));

  return {
    platform,
    total: apps.length,
    enabledCount: apps.filter((a) => a.enabled).length,
    apps,
  };
}

async function toggleStartupApp(id) {
  if (os.platform() !== 'win32') {
    const err = new Error('La gestión directa de inicio automático solo está disponible en Windows por ahora.');
    err.status = 501;
    throw err;
  }

  if (startupRegistry.size === 0) {
    await getStartupApps();
  }

  const entry = startupRegistry.get(id);
  if (!entry) {
    const err = new Error('Entrada de inicio no encontrada.');
    err.status = 404;
    throw err;
  }

  if (!entry.canToggle) {
    const err = new Error(
      `"${entry.name}" pertenece al nivel de Sistema (HKLM) y requiere permisos de administrador para modificarse.`
    );
    err.status = 403;
    throw err;
  }

  const safeNameB64 = Buffer.from(entry.name, 'utf8').toString('base64');
  const fromPath = entry.enabled
    ? 'HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\Run'
    : 'HKCU:\\Software\\SysLoom\\DisabledRun';
  const toPath = entry.enabled
    ? 'HKCU:\\Software\\SysLoom\\DisabledRun'
    : 'HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\Run';

  const script = `
    $ErrorActionPreference = 'Stop'
    $name = [System.Text.Encoding]::UTF8.GetString([System.Convert]::FromBase64String('${safeNameB64}'))
    $from = '${fromPath}'
    $to = '${toPath}'
    if (-not (Test-Path $to)) { New-Item -Path $to -Force | Out-Null }
    $val = (Get-ItemProperty -Path $from -Name $name).$name
    Set-ItemProperty -Path $to -Name $name -Value $val
    Remove-ItemProperty -Path $from -Name $name
    Write-Output 'OK'
  `;

  await runPowerShell(script);
  const newState = !entry.enabled;
  return {
    success: true,
    id,
    name: entry.name,
    enabled: newState,
    message: newState
      ? `"${entry.name}" fue habilitado nuevamente en el inicio de Windows.`
      : `"${entry.name}" fue deshabilitado del inicio automático (respaldado de forma segura para revertirlo cuando quieras).`,
  };
}

module.exports = {
  getStartupApps,
  toggleStartupApp,
};
