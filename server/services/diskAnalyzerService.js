const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');
const { spawn } = require('child_process');

const MAX_DEPTH = 5;
const MAX_HOME_DEPTH = 4;
const MAX_ENTRIES = 35000;
const TOP_LARGE_FILES = 30;
const TOP_FOLDERS = 12;
const DEFAULT_MIN_SIZE_MB = 25;
const MIN_ALLOWED_SIZE_MB = 1;
const MAX_ALLOWED_SIZE_MB = 10000;

const IGNORED_DIRS = new Set([
  'node_modules',
  '.git',
  'appdata',
  '$recycle.bin',
]);

/**
 * Mapa en memoria de ID opaco (lf_<hex>) -> ruta real del archivo encontrado en el último escaneo.
 * Por seguridad, el cliente NUNCA envía rutas arbitrarias del disco; solo envía el ID opaco.
 */
const fileRegistry = new Map();

function getAllowlistedTargets() {
  const home = os.homedir();
  return [
    { id: 'downloads', label: 'Downloads', path: path.join(home, 'Downloads'), maxDepth: MAX_DEPTH },
    { id: 'desktop', label: 'Desktop', path: path.join(home, 'Desktop'), maxDepth: MAX_DEPTH },
    { id: 'documents', label: 'Documents', path: path.join(home, 'Documents'), maxDepth: MAX_DEPTH },
    { id: 'videos', label: 'Videos', path: path.join(home, 'Videos'), maxDepth: MAX_DEPTH },
    { id: 'pictures', label: 'Pictures', path: path.join(home, 'Pictures'), maxDepth: MAX_DEPTH },
    { id: 'home', label: 'User Home', path: home, maxDepth: MAX_HOME_DEPTH },
  ];
}

function clampMinSizeMB(raw) {
  const parsed = Number(raw);
  if (!Number.isFinite(parsed)) return DEFAULT_MIN_SIZE_MB;
  return Math.min(MAX_ALLOWED_SIZE_MB, Math.max(MIN_ALLOWED_SIZE_MB, parsed));
}

function bytesToMB(bytes) {
  return Number((bytes / (1024 ** 2)).toFixed(2));
}

/**
 * Escanea de forma segura y asíncrona uno de los directorios de usuario permitidos
 * buscando los archivos más pesados y las subcarpetas inmediatas con mayor tamaño.
 */
async function scanLargeFiles({ target = 'downloads', minSizeMB = DEFAULT_MIN_SIZE_MB } = {}) {
  const startedAt = Date.now();
  const targets = getAllowlistedTargets();
  const targetKey = typeof target === 'string' ? target.trim().toLowerCase() : 'downloads';
  const selectedTarget = targets.find((t) => t.id === targetKey) || targets[0];
  const clampedMinMB = clampMinSizeMB(minSizeMB);
  const minSizeBytes = Math.round(clampedMinMB * 1024 * 1024);

  const availableTargets = targets.map((t) => ({
    id: t.id,
    label: t.label,
    path: t.path,
    exists: fs.existsSync(t.path),
  }));

  fileRegistry.clear();

  const rootExists = fs.existsSync(selectedTarget.path);
  if (!rootExists) {
    return {
      target: {
        id: selectedTarget.id,
        label: selectedTarget.label,
        path: selectedTarget.path,
      },
      availableTargets,
      minSizeMB: clampedMinMB,
      scannedFiles: 0,
      scannedFolders: 0,
      truncated: false,
      durationMs: Date.now() - startedAt,
      totalLargeMB: 0,
      largeFiles: [],
      topFolders: [],
    };
  }

  let scannedFiles = 0;
  let scannedFolders = 0;
  let visitedEntries = 0;
  let truncated = false;

  const largeCandidates = [];
  const folderStats = new Map(); // immediateFolderName -> { name, sizeBytes, fileCount }

  const addFolderMetrics = (topFolderName, sizeBytes) => {
    if (!topFolderName) return;
    let bucket = folderStats.get(topFolderName);
    if (!bucket) {
      bucket = { name: topFolderName, sizeBytes: 0, fileCount: 0 };
      folderStats.set(topFolderName, bucket);
    }
    bucket.sizeBytes += sizeBytes;
    bucket.fileCount += 1;
  };

  async function walk(currentDir, depth, topFolderName) {
    if (truncated || depth > selectedTarget.maxDepth) return;

    let entries;
    try {
      entries = await fs.promises.readdir(currentDir, { withFileTypes: true });
    } catch {
      return;
    }

    for (const entry of entries) {
      if (visitedEntries >= MAX_ENTRIES) {
        truncated = true;
        return;
      }
      visitedEntries += 1;

      if (entry.isSymbolicLink()) continue;

      const entryName = entry.name;
      const fullPath = path.join(currentDir, entryName);

      if (entry.isDirectory()) {
        if (IGNORED_DIRS.has(entryName.toLowerCase())) continue;
        scannedFolders += 1;
        const immediateFolder = depth === 0 ? entryName : topFolderName;
        if (depth === 0 && !folderStats.has(entryName)) {
          folderStats.set(entryName, { name: entryName, sizeBytes: 0, fileCount: 0 });
        }
        if (depth < selectedTarget.maxDepth) {
          await walk(fullPath, depth + 1, immediateFolder);
        }
      } else if (entry.isFile()) {
        let stat;
        try {
          stat = await fs.promises.stat(fullPath);
        } catch {
          continue;
        }

        scannedFiles += 1;
        const sizeBytes = stat.size || 0;

        if (topFolderName) {
          addFolderMetrics(topFolderName, sizeBytes);
        }

        if (sizeBytes >= minSizeBytes) {
          largeCandidates.push({
            fullPath,
            name: entryName,
            relativePath: path.relative(selectedTarget.path, fullPath),
            ext: path.extname(entryName).toLowerCase(),
            sizeBytes,
            sizeMB: bytesToMB(sizeBytes),
            modifiedAt: stat.mtime ? stat.mtime.toISOString() : null,
          });
        }
      }
    }
  }

  await walk(selectedTarget.path, 0, null);

  largeCandidates.sort((a, b) => b.sizeBytes - a.sizeBytes);
  const topLargeRaw = largeCandidates.slice(0, TOP_LARGE_FILES);

  let totalLargeBytes = 0;
  const largeFiles = topLargeRaw.map((item) => {
    const id = `lf_${crypto.randomBytes(6).toString('hex')}`;
    fileRegistry.set(id, item.fullPath);
    totalLargeBytes += item.sizeBytes;

    return {
      id,
      name: item.name,
      relativePath: item.relativePath,
      ext: item.ext,
      sizeBytes: item.sizeBytes,
      sizeMB: item.sizeMB,
      modifiedAt: item.modifiedAt,
    };
  });

  const topFolders = Array.from(folderStats.values())
    .filter((f) => f.sizeBytes > 0)
    .sort((a, b) => b.sizeBytes - a.sizeBytes)
    .slice(0, TOP_FOLDERS)
    .map((f) => ({
      name: f.name,
      sizeBytes: f.sizeBytes,
      sizeMB: bytesToMB(f.sizeBytes),
      fileCount: f.fileCount,
    }));

  return {
    target: {
      id: selectedTarget.id,
      label: selectedTarget.label,
      path: selectedTarget.path,
    },
    availableTargets,
    minSizeMB: clampedMinMB,
    scannedFiles,
    scannedFolders,
    truncated,
    durationMs: Date.now() - startedAt,
    totalLargeMB: bytesToMB(totalLargeBytes),
    largeFiles,
    topFolders,
  };
}

/**
 * Abre la ubicación de un archivo previamente escaneado en el explorador del sistema operativo,
 * validando estrictamente su ID opaco contra el registro en memoria.
 */
async function revealFileLocation(id) {
  if (!id || typeof id !== 'string' || !/^lf_[a-f0-9]{12}$/.test(id.trim())) {
    const err = new Error('ID de archivo inválido.');
    err.status = 400;
    throw err;
  }

  const realPath = fileRegistry.get(id.trim());
  if (!realPath) {
    const err = new Error('Archivo no encontrado en el escaneo actual. Vuelve a escanear la carpeta.');
    err.status = 404;
    throw err;
  }

  try {
    await fs.promises.access(realPath, fs.constants.F_OK);
  } catch {
    fileRegistry.delete(id.trim());
    const err = new Error('El archivo ya no existe en el disco.');
    err.status = 404;
    throw err;
  }

  const platform = os.platform();
  let executable;
  let args;

  if (platform === 'win32') {
    executable = 'explorer.exe';
    args = [`/select,${realPath}`];
  } else if (platform === 'darwin') {
    executable = 'open';
    args = ['-R', realPath];
  } else {
    executable = 'xdg-open';
    args = [path.dirname(realPath)];
  }

  const child = spawn(executable, args, {
    shell: false,
    detached: true,
    stdio: 'ignore',
  });
  child.on('error', () => {
    // Evitar excepciones no manejadas si el explorador del SO no está disponible
  });
  child.unref();

  return {
    ok: true,
    message: 'Ubicación abierta en el explorador de archivos.',
  };
}

module.exports = {
  scanLargeFiles,
  revealFileLocation,
};
