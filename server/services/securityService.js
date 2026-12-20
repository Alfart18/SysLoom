const { execFile, spawn } = require('child_process');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const processService = require('./processService');

const OPAQUE_ID_REGEX = /^sec_[0-9a-f]{12}$/;
const MAX_SUSPICIOUS_PATHS = 25;
const MAX_EXPOSED_PORTS = 40;
const MAX_HASH_SIZE_BYTES = 512 * 1024 * 1024; // 512 MB safety guard

/**
 * Mapa en memoria de ID opaco (sec_<12-hex>) -> ruta real del ejecutable detectado en auditSuspiciousActivity().
 * Por seguridad, el cliente NUNCA envía rutas arbitrarias del disco; solo envía el ID opaco.
 */
const executableRegistry = new Map();

/**
 * Estado en memoria del análisis rápido de Windows Defender.
 */
const scanState = {
  status: 'idle',
  startedAt: null,
  completedAt: null,
  message: '',
};

function createHttpError(message, status = 400) {
  const err = new Error(message);
  err.status = status;
  return err;
}

function runPowerShell(script, { timeout = 12000, env = process.env } = {}) {
  const fullScript = `[Console]::OutputEncoding = [System.Text.Encoding]::UTF8\n${script}`;
  return new Promise((resolve, reject) => {
    execFile(
      'powershell.exe',
      ['-NoProfile', '-NonInteractive', '-Command', fullScript],
      {
        maxBuffer: 10 * 1024 * 1024,
        timeout,
        windowsHide: true,
        shell: false,
        env,
      },
      (err, stdout, stderr) => {
        if (err) {
          const detail = String(stderr || err.message || '').trim();
          const wrapped = new Error(detail || 'Error al ejecutar PowerShell.');
          wrapped.code = err.code;
          wrapped.killed = err.killed;
          return reject(wrapped);
        }
        resolve(String(stdout || '').trim());
      }
    );
  });
}

function parsePsDate(raw) {
  if (!raw) return null;
  const s = String(raw);
  const msMatch = s.match(/\/Date\((-?\d+)\)\//);
  if (msMatch) {
    const d = new Date(Number(msMatch[1]));
    return Number.isNaN(d.getTime()) ? null : d;
  }
  const d = new Date(s);
  return Number.isNaN(d.getTime()) ? null : d;
}

function extractSignerCN(subject) {
  if (!subject) return '';
  const text = String(subject).trim();
  const cnMatch = text.match(/(?:^|,)\s*CN=([^,]+)/i);
  if (cnMatch && cnMatch[1]) {
    return cnMatch[1].replace(/^"|"$/g, '').trim();
  }
  return text.slice(0, 120);
}

function detectRiskyFolder(filePath) {
  const lower = String(filePath || '').toLowerCase();
  if (lower.includes('\\appdata\\local\\temp\\') || lower.includes('\\temp\\')) {
    return {
      key: 'temp',
      labelEs: 'carpeta temporal (Temp)',
      labelEn: 'temporary folder (Temp)',
    };
  }
  if (lower.includes('\\downloads\\')) {
    return {
      key: 'downloads',
      labelEs: 'carpeta de Descargas (Downloads)',
      labelEn: 'Downloads folder',
    };
  }
  if (lower.includes('\\users\\public\\')) {
    return {
      key: 'public',
      labelEs: 'carpeta Pública (Users\\Public)',
      labelEn: 'Public folder (Users\\Public)',
    };
  }
  return {
    key: 'user',
    labelEs: 'carpeta de usuario',
    labelEn: 'user folder',
  };
}

function computeSecurityScore(defender, firewall, threats) {
  if (!defender && !firewall) {
    return { securityScore: null, grade: 'N/A' };
  }

  let score = 0;

  if (defender?.realTimeProtectionEnabled === true) {
    score += 35;
  }
  if (defender?.antivirusEnabled === true) {
    score += 15;
  }

  if (firewall) {
    const enabledProfiles = [firewall.domain, firewall.private, firewall.public].filter(Boolean).length;
    score += Math.round((enabledProfiles / 3) * 25);
  }

  if (
    defender &&
    typeof defender.signatureAgeDays === 'number' &&
    Number.isFinite(defender.signatureAgeDays) &&
    defender.signatureAgeDays <= 3
  ) {
    score += 15;
  }

  const hasUnresolvedThreat = Array.isArray(threats)
    ? threats.some((t) => t.actionSuccess === false)
    : false;
  if (!hasUnresolvedThreat) {
    score += 10;
  }

  const securityScore = Math.max(0, Math.min(100, score));
  let grade = 'Crítico';
  if (securityScore >= 90) {
    grade = 'Excelente';
  } else if (securityScore >= 75) {
    grade = 'Bueno';
  } else if (securityScore >= 50) {
    grade = 'Atención';
  }

  return { securityScore, grade };
}

function computeFileSha256(filePath) {
  return new Promise((resolve, reject) => {
    const hash = crypto.createHash('sha256');
    const stream = fs.createReadStream(filePath);
    stream.on('data', (chunk) => hash.update(chunk));
    stream.on('end', () => resolve(hash.digest('hex')));
    stream.on('error', (err) => reject(err));
  });
}

async function getSecurityStatus() {
  const checkedAt = new Date().toISOString();
  if (process.platform !== 'win32') {
    return {
      supported: false,
      platform: process.platform,
      defender: null,
      firewall: null,
      threats: [],
      securityScore: null,
      grade: 'N/A',
      checkedAt,
      message: 'Windows Security Center solo está disponible en Windows.',
    };
  }

  const script = `
    $ErrorActionPreference = 'Stop'
    $result = @{
      defender = $null
      firewall = $null
      threats = @()
    }

    try {
      $mp = Get-MpComputerStatus
      $sigUpdated = $mp.AntivirusSignatureLastUpdated
      $sigAgeDays = $null
      if ($null -ne $sigUpdated) {
        $sigAgeDays = [math]::Round(((Get-Date) - $sigUpdated).TotalDays, 1)
        if ($sigAgeDays -lt 0) { $sigAgeDays = 0 }
      }
      $result.defender = [PSCustomObject]@{
        antivirusEnabled = [bool]$mp.AntivirusEnabled
        realTimeProtectionEnabled = [bool]$mp.RealTimeProtectionEnabled
        behaviorMonitorEnabled = [bool]$mp.BehaviorMonitorEnabled
        ioavProtectionEnabled = [bool]$mp.IoavProtectionEnabled
        signatureVersion = [string]($mp.AntivirusSignatureVersion)
        signatureLastUpdated = if ($null -ne $sigUpdated) { $sigUpdated.ToUniversalTime().ToString('o') } else { $null }
        signatureAgeDays = $sigAgeDays
        quickScanAgeDays = if ($null -ne $mp.QuickScanAge -and $mp.QuickScanAge -lt 4294967295) { [int]$mp.QuickScanAge } else { $null }
        engineVersion = [string]($mp.AMEngineVersion)
      }
    } catch {
      $result.defender = $null
    }

    try {
      $profiles = Get-NetFirewallProfile
      $fw = [ordered]@{ domain = $false; private = $false; public = $false }
      foreach ($p in $profiles) {
        $n = ([string]$p.Name).ToLower()
        if ($fw.Contains($n)) {
          $fw[$n] = [bool]$p.Enabled
        }
      }
      $result.firewall = [PSCustomObject]$fw
    } catch {
      $result.firewall = $null
    }

    try {
      $threatMap = @{}
      try {
        $known = @(Get-MpThreat | Where-Object { $null -ne $_ })
        foreach ($kt in $known) {
          if ($null -ne $kt.ThreatID -and $kt.ThreatName) {
            $threatMap[[string]$kt.ThreatID] = [string]$kt.ThreatName
          }
        }
      } catch {}

      $detections = @(Get-MpThreatDetection | Where-Object { $null -ne $_ } | Sort-Object InitialDetectionTime -Descending | Select-Object -First 10)
      $threatList = @()
      foreach ($d in $detections) {
        if ($null -eq $d) { continue }
        $tid = [string]$d.ThreatID
        if (-not $tid -and $null -eq $d.InitialDetectionTime -and $null -eq $d.Resources) { continue }
        $name = if ($threatMap.ContainsKey($tid)) { $threatMap[$tid] } elseif ($tid) { "Threat #$tid" } else { 'Unknown threat' }
        $resArr = @()
        if ($null -ne $d.Resources) {
          foreach ($r in @($d.Resources | Select-Object -First 3)) {
            $rs = [string]$r
            if ($rs.Length -gt 180) { $rs = $rs.Substring(0, 177) + '...' }
            $resArr += $rs
          }
        }
        $threatList += [PSCustomObject]@{
          threatName = $name
          actionSuccess = if ($null -ne $d.ActionSuccess) { [bool]$d.ActionSuccess } else { $true }
          initialDetectionTime = if ($null -ne $d.InitialDetectionTime) { $d.InitialDetectionTime.ToUniversalTime().ToString('o') } else { $null }
          resources = $resArr
        }
      }
      $result.threats = $threatList
    } catch {
      $result.threats = @()
    }

    $result | ConvertTo-Json -Depth 5 -Compress
  `;

  let raw;
  try {
    raw = await runPowerShell(script, { timeout: 12000 });
  } catch (err) {
    return {
      supported: true,
      platform: process.platform,
      defender: null,
      firewall: null,
      threats: [],
      securityScore: null,
      grade: 'N/A',
      checkedAt,
      message: `No se pudo consultar el estado de seguridad: ${err.message}`,
    };
  }

  let parsed = {};
  try {
    parsed = raw ? JSON.parse(raw) : {};
  } catch {
    parsed = {};
  }

  const defender = parsed.defender
    ? {
        antivirusEnabled: Boolean(parsed.defender.antivirusEnabled),
        realTimeProtectionEnabled: Boolean(parsed.defender.realTimeProtectionEnabled),
        behaviorMonitorEnabled: Boolean(parsed.defender.behaviorMonitorEnabled),
        ioavProtectionEnabled: Boolean(parsed.defender.ioavProtectionEnabled),
        signatureVersion: String(parsed.defender.signatureVersion || ''),
        signatureLastUpdated: (() => {
          const d = parsePsDate(parsed.defender.signatureLastUpdated);
          return d ? d.toISOString() : null;
        })(),
        signatureAgeDays:
          typeof parsed.defender.signatureAgeDays === 'number' && Number.isFinite(parsed.defender.signatureAgeDays)
            ? parsed.defender.signatureAgeDays
            : null,
        quickScanAgeDays:
          typeof parsed.defender.quickScanAgeDays === 'number' && Number.isFinite(parsed.defender.quickScanAgeDays)
            ? parsed.defender.quickScanAgeDays
            : null,
        engineVersion: String(parsed.defender.engineVersion || ''),
      }
    : null;

  const firewall = parsed.firewall
    ? {
        domain: Boolean(parsed.firewall.domain),
        private: Boolean(parsed.firewall.private),
        public: Boolean(parsed.firewall.public),
      }
    : null;

  const rawThreats = Array.isArray(parsed.threats)
    ? parsed.threats
    : parsed.threats
      ? [parsed.threats]
      : [];

  const threats = rawThreats.map((t) => {
    const dt = parsePsDate(t.initialDetectionTime);
    const resList = Array.isArray(t.resources) ? t.resources : t.resources ? [t.resources] : [];
    return {
      threatName: String(t.threatName || 'Unknown threat'),
      actionSuccess: t.actionSuccess !== false,
      initialDetectionTime: dt ? dt.toISOString() : null,
      resources: resList.slice(0, 3).map((r) => String(r).slice(0, 180)),
    };
  });

  const { securityScore, grade } = computeSecurityScore(defender, firewall, threats);

  return {
    supported: true,
    platform: process.platform,
    defender,
    firewall,
    threats,
    securityScore,
    grade,
    checkedAt,
    message: !defender
      ? 'No se obtuvo estado de Microsoft Defender (puede haber otro antivirus activo o el servicio estar deshabilitado).'
      : '',
  };
}

async function auditSuspiciousActivity() {
  const checkedAt = new Date().toISOString();
  executableRegistry.clear();

  if (process.platform !== 'win32') {
    return {
      supported: false,
      scannedProcesses: 0,
      suspiciousProcesses: [],
      exposedPorts: [],
      summary: {
        unsignedRisky: 0,
        totalRisky: 0,
        exposedCount: 0,
      },
      checkedAt,
    };
  }

  const psScript = `
    $ErrorActionPreference = 'SilentlyContinue'
    $allProcs = @(Get-Process | Where-Object { $_.Path })
    $scannedCount = $allProcs.Count
    $seen = New-Object 'System.Collections.Generic.HashSet[string]' ([System.StringComparer]::OrdinalIgnoreCase)
    $items = @()

    foreach ($p in $allProcs) {
      $exePath = [string]$p.Path
      if (-not $exePath) { continue }
      $lower = $exePath.ToLower()
      $isRisky = (
        $lower.Contains('\\temp\\') -or
        $lower.Contains('\\appdata\\local\\temp\\') -or
        $lower.Contains('\\downloads\\') -or
        $lower.Contains('\\users\\public\\')
      )
      if (-not $isRisky) { continue }
      if (-not $seen.Add($exePath)) { continue }

      $sigStatus = 'Unknown'
      $signerSubject = ''
      try {
        $sig = Get-AuthenticodeSignature -LiteralPath $exePath -ErrorAction Stop
        $sigStatus = [string]$sig.Status
        if ($null -ne $sig.SignerCertificate) {
          $signerSubject = [string]$sig.SignerCertificate.Subject
        }
      } catch {
        $sigStatus = 'Unknown'
      }

      $items += [PSCustomObject]@{
        pid = [int]$p.Id
        name = [string]$p.ProcessName
        path = $exePath
        signatureStatus = $sigStatus
        signerSubject = $signerSubject
      }

      if ($items.Count -ge ${MAX_SUSPICIOUS_PATHS}) { break }
    }

    [PSCustomObject]@{
      scannedProcesses = $scannedCount
      items = $items
    } | ConvertTo-Json -Depth 4 -Compress
  `;

  const [psResult, portsResult] = await Promise.all([
    runPowerShell(psScript, { timeout: 15000 }).catch(() => ''),
    processService.getOpenPorts().catch(() => ({ total: 0, listening: 0, ports: [] })),
  ]);

  let parsed = { scannedProcesses: 0, items: [] };
  if (psResult) {
    try {
      parsed = JSON.parse(psResult);
    } catch {
      parsed = { scannedProcesses: 0, items: [] };
    }
  }

  const rawItems = Array.isArray(parsed.items)
    ? parsed.items
    : parsed.items
      ? [parsed.items]
      : [];

  let unsignedRisky = 0;
  const suspiciousProcesses = rawItems.map((item) => {
    const exePath = String(item.path || '');
    const id = `sec_${crypto.randomBytes(6).toString('hex')}`;
    executableRegistry.set(id, exePath);

    const signatureStatus = String(item.signatureStatus || 'Unknown');
    const signed = signatureStatus === 'Valid';
    const signer = extractSignerCN(item.signerSubject);
    const folder = detectRiskyFolder(exePath);

    const isExplicitlyUnsigned =
      signatureStatus === 'NotSigned' ||
      signatureStatus === 'HashMismatch' ||
      signatureStatus === 'NotTrusted';

    let riskLevel = 'medium';
    let reasonEs = '';
    let reasonEn = '';

    if (isExplicitlyUnsigned) {
      riskLevel = 'high';
      unsignedRisky += 1;
      if (signatureStatus === 'HashMismatch') {
        reasonEs = `Ejecutable en ${folder.labelEs} con firma digital alterada (${signatureStatus}).`;
        reasonEn = `Executable in ${folder.labelEn} with altered digital signature (${signatureStatus}).`;
      } else {
        reasonEs = `Ejecutable sin firma digital válida ejecutándose desde ${folder.labelEs}.`;
        reasonEn = `Unsigned executable running from ${folder.labelEn}.`;
      }
    } else if (signed) {
      riskLevel = 'medium';
      reasonEs = `Ejecutable firmado (${signer || 'editor válido'}) ejecutándose desde ${folder.labelEs}.`;
      reasonEn = `Signed executable (${signer || 'valid publisher'}) running from ${folder.labelEn}.`;
    } else {
      riskLevel = 'medium';
      reasonEs = `Ejecutable en ${folder.labelEs} con estado de firma desconocido (${signatureStatus}).`;
      reasonEn = `Executable in ${folder.labelEn} with unknown signature status (${signatureStatus}).`;
    }

    return {
      id,
      pid: Number(item.pid) || 0,
      name: String(item.name || path.basename(exePath)),
      path: exePath,
      riskLevel,
      reasonEs,
      reasonEn,
      signed,
      signer,
      signatureStatus,
    };
  });

  suspiciousProcesses.sort((a, b) => {
    const rank = { high: 0, medium: 1, low: 2 };
    const diff = (rank[a.riskLevel] ?? 2) - (rank[b.riskLevel] ?? 2);
    if (diff !== 0) return diff;
    return a.name.localeCompare(b.name);
  });

  const allPorts = Array.isArray(portsResult?.ports) ? portsResult.ports : [];
  const exposedPorts = allPorts
    .filter((p) => {
      if (p.state !== 'LISTEN') return false;
      const addr = String(p.localAddress || '').trim();
      return addr === '0.0.0.0' || addr === '::' || addr === '*';
    })
    .slice(0, MAX_EXPOSED_PORTS)
    .map((p) => ({
      port: p.localPort,
      protocol: p.protocol,
      address: p.localAddress,
      pid: p.pid,
      processName: p.processName,
    }));

  return {
    supported: true,
    scannedProcesses: Number(parsed.scannedProcesses) || 0,
    suspiciousProcesses,
    exposedPorts,
    summary: {
      unsignedRisky,
      totalRisky: suspiciousProcesses.length,
      exposedCount: exposedPorts.length,
    },
    checkedAt,
  };
}

function getScanState() {
  return { ...scanState };
}

function startQuickScan() {
  if (scanState.status === 'running') {
    return { started: false, state: getScanState() };
  }

  if (process.platform !== 'win32') {
    throw createHttpError('Windows Defender solo está disponible en Windows.', 400);
  }

  scanState.status = 'running';
  scanState.startedAt = new Date().toISOString();
  scanState.completedAt = null;
  scanState.message = 'Análisis rápido de Windows Defender en curso...';

  const child = execFile(
    'powershell.exe',
    ['-NoProfile', '-NonInteractive', '-Command', 'Start-MpScan -ScanType QuickScan'],
    {
      timeout: 600000,
      windowsHide: true,
      shell: false,
      maxBuffer: 2 * 1024 * 1024,
    },
    (err, _stdout, stderr) => {
      scanState.completedAt = new Date().toISOString();
      if (err) {
        const detail = String(stderr || err.message || '').trim();
        scanState.status = 'error';
        if (err.killed) {
          scanState.message = 'El análisis rápido superó el tiempo límite (10 minutos).';
        } else if (/access is denied|acceso denegado|0x80070005/i.test(detail)) {
          scanState.message = 'Se requieren permisos de administrador o que Defender esté habilitado para iniciar el análisis.';
        } else {
          scanState.message = detail || 'No se pudo completar el análisis rápido de Windows Defender.';
        }
        return;
      }
      scanState.status = 'completed';
      scanState.message = 'Análisis rápido de Windows Defender completado sin errores.';
    }
  );

  if (typeof child.unref === 'function') {
    child.unref();
  }

  return { started: true, state: getScanState() };
}

async function updateDefenderSignatures() {
  if (process.platform !== 'win32') {
    return {
      ok: false,
      message: 'Disponible solo en Windows.',
    };
  }

  try {
    await runPowerShell('Update-MpSignature -ErrorAction Stop', { timeout: 45000 });
    return {
      ok: true,
      message: 'Firmas de Windows Defender actualizadas correctamente.',
      updatedAt: new Date().toISOString(),
    };
  } catch (err) {
    const detail = String(err.message || '').trim();
    let message = 'No se pudieron actualizar las firmas de Windows Defender.';
    if (err.killed || /timeout/i.test(detail)) {
      message = 'La actualización de firmas superó el tiempo de espera (45 s). Revisa tu conexión e inténtalo de nuevo.';
    } else if (/access is denied|acceso denegado|elevation|0x80070005|0x800106ba/i.test(detail)) {
      message = 'No se pudieron actualizar las firmas: pueden requerirse permisos de administrador o que Defender esté activo.';
    } else if (detail) {
      message = `No se pudieron actualizar las firmas (puede requerir permisos de administrador o política de equipo). Detalle: ${detail.slice(0, 220)}`;
    }
    return {
      ok: false,
      message,
    };
  }
}

async function inspectExecutableById(id) {
  const cleanId = typeof id === 'string' ? id.trim() : '';
  if (!OPAQUE_ID_REGEX.test(cleanId)) {
    throw createHttpError('ID de ejecutable inválido.', 400);
  }

  const realPath = executableRegistry.get(cleanId);
  if (!realPath) {
    throw createHttpError('Ejecutable no encontrado en la auditoría actual. Ejecuta una nueva auditoría.', 404);
  }

  let stat;
  try {
    stat = await fs.promises.stat(realPath);
  } catch {
    executableRegistry.delete(cleanId);
    throw createHttpError('El archivo ejecutable ya no existe o no es accesible en el disco.', 404);
  }

  if (!stat.isFile()) {
    executableRegistry.delete(cleanId);
    throw createHttpError('La ruta registrada no corresponde a un archivo válido.', 404);
  }

  if (stat.size > MAX_HASH_SIZE_BYTES) {
    throw createHttpError('El archivo supera el límite máximo (512 MB) para calcular SHA-256 local.', 400);
  }

  let sha256;
  try {
    sha256 = await computeFileSha256(realPath);
  } catch (err) {
    throw createHttpError(`No se pudo leer el archivo para calcular SHA-256: ${err.message}`, 500);
  }

  let signed = false;
  let signer = '';
  let signatureStatus = 'Unsupported';

  if (process.platform === 'win32') {
    const sigScript = `
      $ErrorActionPreference = 'Stop'
      try {
        $sig = Get-AuthenticodeSignature -LiteralPath $env:SYSLOOM_TARGET_FILE
        [PSCustomObject]@{
          signatureStatus = [string]$sig.Status
          signerSubject = if ($null -ne $sig.SignerCertificate) { [string]$sig.SignerCertificate.Subject } else { '' }
        } | ConvertTo-Json -Compress
      } catch {
        [PSCustomObject]@{
          signatureStatus = 'Unknown'
          signerSubject = ''
        } | ConvertTo-Json -Compress
      }
    `;

    try {
      const out = await runPowerShell(sigScript, {
        timeout: 12000,
        env: {
          ...process.env,
          SYSLOOM_TARGET_FILE: realPath,
        },
      });
      if (out) {
        const sigParsed = JSON.parse(out);
        signatureStatus = String(sigParsed.signatureStatus || 'Unknown');
        signed = signatureStatus === 'Valid';
        signer = extractSignerCN(sigParsed.signerSubject);
      } else {
        signatureStatus = 'Unknown';
      }
    } catch {
      signatureStatus = 'Unknown';
    }
  }

  return {
    id: cleanId,
    name: path.basename(realPath),
    path: realPath,
    sizeBytes: stat.size,
    sha256,
    signed,
    signer,
    signatureStatus,
    virusTotalUrl: `https://www.virustotal.com/gui/file/${sha256}`,
    inspectedAt: new Date().toISOString(),
  };
}

function openWindowsSecurity() {
  if (process.platform !== 'win32') {
    throw createHttpError('Seguridad de Windows solo está disponible en Windows.', 400);
  }

  const child = spawn('explorer.exe', ['windowsdefender:'], {
    shell: false,
    detached: true,
    stdio: 'ignore',
  });
  child.on('error', () => {
    // Evitar excepciones no manejadas si explorer.exe falla al abrir el URI
  });
  child.unref();

  return {
    ok: true,
    message: 'Seguridad de Windows abierta correctamente.',
  };
}

module.exports = {
  getSecurityStatus,
  auditSuspiciousActivity,
  getScanState,
  startQuickScan,
  updateDefenderSignatures,
  inspectExecutableById,
  openWindowsSecurity,
};
