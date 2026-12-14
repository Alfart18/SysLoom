const fs = require('fs');
const path = require('path');
const os = require('os');
const { execFile } = require('child_process');

/**
 * Calcula recursivamente tamaño y conteo de archivos con límite de profundidad seguro.
 */
function measureDirectory(dirPath, maxDepth = 6) {
  let bytes = 0;
  let files = 0;

  if (!dirPath || !fs.existsSync(dirPath)) {
    return { bytes: 0, files: 0, exists: false };
  }

  function walk(current, depth) {
    if (depth > maxDepth) return;
    let entries;
    try {
      entries = fs.readdirSync(current, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      const full = path.join(current, entry.name);
      try {
        if (entry.isSymbolicLink()) continue;
        if (entry.isDirectory()) {
          walk(full, depth + 1);
        } else if (entry.isFile()) {
          const stat = fs.statSync(full);
          bytes += stat.size;
          files += 1;
        }
      } catch {
        // Ignorar archivos bloqueados o sin permisos
      }
    }
  }

  walk(dirPath, 0);
  return { bytes, files, exists: true };
}

/**
 * Borra el contenido de una carpeta de caché/temp omitiendo archivos en uso sin lanzar error fatal.
 */
function cleanDirectoryContents(dirPath) {
  let freedBytes = 0;
  let removedFiles = 0;
  let skippedFiles = 0;

  if (!dirPath || !fs.existsSync(dirPath)) {
    return { freedBytes, removedFiles, skippedFiles };
  }

  function removeEntry(targetPath) {
    let stat;
    try {
      stat = fs.lstatSync(targetPath);
    } catch {
      skippedFiles += 1;
      return;
    }

    if (stat.isSymbolicLink()) return;

    if (stat.isDirectory()) {
      let children = [];
      try {
        children = fs.readdirSync(targetPath);
      } catch {
        skippedFiles += 1;
        return;
      }
      for (const child of children) {
        removeEntry(path.join(targetPath, child));
      }
      try {
        fs.rmdirSync(targetPath);
      } catch {
        // Carpeta aún tiene archivos en uso
      }
    } else {
      try {
        const size = stat.size;
        fs.unlinkSync(targetPath);
        freedBytes += size;
        removedFiles += 1;
      } catch {
        skippedFiles += 1;
      }
    }
  }

  let topEntries = [];
  try {
    topEntries = fs.readdirSync(dirPath);
  } catch {
    return { freedBytes, removedFiles, skippedFiles };
  }

  for (const name of topEntries) {
    removeEntry(path.join(dirPath, name));
  }

  return { freedBytes, removedFiles, skippedFiles };
}

function getRecycleBinStatsWindows() {
  const script = `
    $ErrorActionPreference = 'SilentlyContinue'
    $shell = New-Object -ComObject Shell.Application
    $bin = $shell.NameSpace(0x0a)
    $items = $bin.Items()
    $count = $items.Count
    $size = 0
    foreach ($it in $items) { $size += [int64]$it.Size }
    [PSCustomObject]@{ files = $count; bytes = $size } | ConvertTo-Json -Compress
  `;
  return new Promise((resolve) => {
    execFile(
      'powershell.exe',
      ['-NoProfile', '-NonInteractive', '-Command', script],
      { timeout: 10000 },
      (err, stdout) => {
        if (err || !stdout) return resolve({ files: 0, bytes: 0 });
        try {
          resolve(JSON.parse(stdout.trim()));
        } catch {
          resolve({ files: 0, bytes: 0 });
        }
      }
    );
  });
}

function emptyRecycleBinWindows() {
  return new Promise((resolve, reject) => {
    execFile(
      'powershell.exe',
      ['-NoProfile', '-NonInteractive', '-Command', 'Clear-RecycleBin -Force -ErrorAction SilentlyContinue; Write-Output OK'],
      { timeout: 15000 },
      (err) => (err ? reject(err) : resolve())
    );
  });
}

function getWhitelistedTargets() {
  const home = os.homedir();
  const localAppData = process.env.LOCALAPPDATA || path.join(home, 'AppData', 'Local');
  const tempDir = os.tmpdir();

  const targets = [
    {
      id: 'user_temp',
      name: 'Archivos Temporales del Usuario',
      description: 'Archivos temporales acumulados por aplicaciones e instaladores (%TEMP%).',
      path: tempDir,
      risk: 'Seguro',
      type: 'dir',
    },
    {
      id: 'npm_cache',
      name: 'Caché de npm',
      description: 'Paquetes descargados en caché local por Node/npm (se vuelven a descargar si se necesitan).',
      path: os.platform() === 'win32' ? path.join(localAppData, 'npm-cache') : path.join(home, '.npm'),
      risk: 'Seguro',
      type: 'dir',
    },
    {
      id: 'pip_cache',
      name: 'Caché de Python (pip)',
      description: 'Ruedas y paquetes almacenados en caché por pip.',
      path: os.platform() === 'win32' ? path.join(localAppData, 'pip', 'Cache') : path.join(home, '.cache', 'pip'),
      risk: 'Seguro',
      type: 'dir',
    },
    {
      id: 'yarn_cache',
      name: 'Caché de Yarn / pnpm',
      description: 'Archivos de caché local de Yarn.',
      path: os.platform() === 'win32' ? path.join(localAppData, 'Yarn', 'Cache') : path.join(home, '.cache', 'yarn'),
      risk: 'Seguro',
      type: 'dir',
    },
  ];

  if (os.platform() === 'win32') {
    targets.push({
      id: 'recycle_bin',
      name: 'Papelera de Reciclaje',
      description: 'Archivos eliminados pendientes de vaciado definitivo.',
      path: 'Papelera de Windows',
      risk: 'Moderado',
      type: 'recycle_bin',
    });
  }

  return targets;
}

async function scanCleanerTargets() {
  const targets = getWhitelistedTargets();
  const categories = [];
  let totalBytes = 0;

  for (const t of targets) {
    if (t.type === 'recycle_bin') {
      const stats = await getRecycleBinStatsWindows();
      const sizeMB = Number(((stats.bytes || 0) / (1024 ** 2)).toFixed(2));
      totalBytes += stats.bytes || 0;
      categories.push({
        id: t.id,
        name: t.name,
        description: t.description,
        path: t.path,
        risk: t.risk,
        files: stats.files || 0,
        bytes: stats.bytes || 0,
        sizeMB,
        canClean: (stats.files || 0) > 0,
      });
    } else {
      const stats = measureDirectory(t.path);
      const sizeMB = Number((stats.bytes / (1024 ** 2)).toFixed(2));
      totalBytes += stats.bytes;
      categories.push({
        id: t.id,
        name: t.name,
        description: t.description,
        path: t.path,
        risk: t.risk,
        files: stats.files,
        bytes: stats.bytes,
        sizeMB,
        canClean: stats.exists && stats.files > 0,
      });
    }
  }

  return {
    totalBytes,
    totalMB: Number((totalBytes / (1024 ** 2)).toFixed(2)),
    categories,
  };
}

async function cleanTargets(ids = []) {
  if (!Array.isArray(ids) || ids.length === 0) {
    const err = new Error('Debes seleccionar al menos una categoría válida para limpiar.');
    err.status = 400;
    throw err;
  }

  const whitelisted = new Map(getWhitelistedTargets().map((t) => [t.id, t]));
  let totalFreedBytes = 0;
  let totalRemovedFiles = 0;
  let totalSkippedFiles = 0;
  const details = [];

  for (const id of ids) {
    const target = whitelisted.get(id);
    if (!target) continue;

    if (target.type === 'recycle_bin') {
      const before = await getRecycleBinStatsWindows();
      await emptyRecycleBinWindows();
      totalFreedBytes += before.bytes || 0;
      totalRemovedFiles += before.files || 0;
      details.push({
        id: target.id,
        name: target.name,
        freedMB: Number(((before.bytes || 0) / (1024 ** 2)).toFixed(2)),
        removedFiles: before.files || 0,
        skippedFiles: 0,
      });
    } else {
      const res = cleanDirectoryContents(target.path);
      totalFreedBytes += res.freedBytes;
      totalRemovedFiles += res.removedFiles;
      totalSkippedFiles += res.skippedFiles;
      details.push({
        id: target.id,
        name: target.name,
        freedMB: Number((res.freedBytes / (1024 ** 2)).toFixed(2)),
        removedFiles: res.removedFiles,
        skippedFiles: res.skippedFiles,
      });
    }
  }

  const freedMB = Number((totalFreedBytes / (1024 ** 2)).toFixed(2));
  return {
    success: true,
    freedMB,
    removedFiles: totalRemovedFiles,
    skippedFiles: totalSkippedFiles,
    details,
    message: `Limpieza completada: se liberaron ${freedMB} MB (${totalRemovedFiles} archivos eliminados${
      totalSkippedFiles > 0 ? `, ${totalSkippedFiles} en uso omitidos` : ''
    }).`,
  };
}

module.exports = {
  scanCleanerTargets,
  cleanTargets,
};
