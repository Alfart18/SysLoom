const fs = require('fs');
const path = require('path');
const si = require('systeminformation');
const systemService = require('./systemService');
const programsService = require('./programsService');
const startupService = require('./startupService');

function getSnapshotsDir() {
  const baseDir = process.env.SYSLOOM_DATA_DIR || path.join(__dirname, '..', '..', 'data');
  return path.join(baseDir, 'snapshots');
}

function ensureSnapshotsDir() {
  const dir = getSnapshotsDir();
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  return dir;
}

async function getHealthReport() {
  const [disco, ram, load, temp, battery, startup] = await Promise.all([
    systemService.getDisco(false),
    systemService.getRam(false),
    si.currentLoad(),
    si.cpuTemperature().catch(() => ({ main: null })),
    si.battery().catch(() => ({ hasBattery: false })),
    startupService.getStartupApps().catch(() => ({ enabledCount: 0, total: 0 })),
  ]);

  let score = 100;
  const checks = [];

  // 1. Memoria RAM
  const ramPct = ram.resumen?.Porcentaje_Uso ?? 0;
  if (ramPct >= 90) {
    score -= 22;
    checks.push({
      category: 'Memoria RAM',
      status: 'critical',
      title: `Uso crítico de RAM (${ramPct}%)`,
      detail: `Solo quedan ${ram.resumen.Memoria_Disponible} libres. Cierra aplicaciones pesadas o revisa procesos activos.`,
    });
  } else if (ramPct >= 78) {
    score -= 10;
    checks.push({
      category: 'Memoria RAM',
      status: 'warning',
      title: `Uso elevado de RAM (${ramPct}%)`,
      detail: `Actualmente usas ${ram.resumen.Memoria_En_Uso} de ${ram.resumen.Memoria_Total}.`,
    });
  } else {
    checks.push({
      category: 'Memoria RAM',
      status: 'ok',
      title: `Memoria saludable (${ramPct}% en uso)`,
      detail: `${ram.resumen.Memoria_Disponible} disponibles de ${ram.resumen.Memoria_Total}.`,
    });
  }

  // 2. Espacio en particiones
  for (const part of disco.particiones || []) {
    const pct = part.Porcentaje_Uso ?? 0;
    if (pct >= 90) {
      score -= 20;
      checks.push({
        category: `Disco ${part.Montaje}`,
        status: 'critical',
        title: `Espacio crítico en ${part.Montaje} (${pct}% usado)`,
        detail: `Solo quedan ${part.Disponible} libres de ${part.Total}. Usa el Limpiador Seguro o desinstala programas pesados.`,
      });
    } else if (pct >= 80) {
      score -= 10;
      checks.push({
        category: `Disco ${part.Montaje}`,
        status: 'warning',
        title: `Espacio reducido en ${part.Montaje} (${pct}% usado)`,
        detail: `Quedan ${part.Disponible} libres de ${part.Total}.`,
      });
    } else {
      checks.push({
        category: `Disco ${part.Montaje}`,
        status: 'ok',
        title: `Espacio saludable en ${part.Montaje} (${pct}% usado)`,
        detail: `${part.Disponible} disponibles de ${part.Total}.`,
      });
    }
  }

  // 3. Estado SMART de unidades físicas
  for (const d of disco.fisicos || []) {
    const smart = String(d.Estado_SMART || '').toLowerCase();
    if (smart.includes('fail') || smart.includes('bad') || smart.includes('pred')) {
      score -= 30;
      checks.push({
        category: 'Salud S.M.A.R.T.',
        status: 'critical',
        title: `Alerta S.M.A.R.T. en ${d.Modelo}`,
        detail: `Estado reportado: ${d.Estado_SMART}. Haz copia de seguridad cuanto antes.`,
      });
    }
  }

  // 4. Carga CPU
  const cpuPct = Number((load.currentLoad || 0).toFixed(1));
  if (cpuPct >= 88) {
    score -= 15;
    checks.push({
      category: 'Procesador',
      status: 'warning',
      title: `Carga alta de CPU (${cpuPct}%)`,
      detail: 'Revisa el Monitor en Vivo para detectar si algún proceso está consumiendo demasiado CPU.',
    });
  } else {
    checks.push({
      category: 'Procesador',
      status: 'ok',
      title: `Carga normal de CPU (${cpuPct}%)`,
      detail: 'El procesador opera dentro de rangos estables.',
    });
  }

  // 5. Temperatura (si el sensor está disponible)
  if (temp && typeof temp.main === 'number' && temp.main > 0) {
    if (temp.main >= 85) {
      score -= 15;
      checks.push({
        category: 'Temperatura CPU',
        status: 'critical',
        title: `Temperatura alta (${temp.main}°C)`,
        detail: 'Verifica ventilación, limpieza de polvo y pasta térmica.',
      });
    } else {
      checks.push({
        category: 'Temperatura CPU',
        status: 'ok',
        title: `Temperatura estable (${temp.main}°C)`,
        detail: 'Dentro del rango térmico normal.',
      });
    }
  }

  // 6. Aplicaciones de inicio
  if (startup.enabledCount > 10) {
    score -= 8;
    checks.push({
      category: 'Inicio de Windows',
      status: 'warning',
      title: `${startup.enabledCount} aplicaciones activas al iniciar`,
      detail: 'Desactivar programas innecesarios en el Gestor de Inicio acelerará el arranque.',
    });
  } else {
    checks.push({
      category: 'Inicio de Windows',
      status: 'ok',
      title: `${startup.enabledCount} aplicaciones activas al iniciar`,
      detail: 'Cantidad razonable de programas de arranque automático.',
    });
  }

  // 7. Batería (si aplica)
  let batteryInfo = null;
  if (battery && battery.hasBattery) {
    const healthPct =
      battery.designedCapacity && battery.maxCapacity
        ? Math.min(100, Math.round((battery.maxCapacity / battery.designedCapacity) * 100))
        : null;
    batteryInfo = {
      percent: battery.percent,
      isCharging: battery.isCharging,
      cycleCount: battery.cycleCount ?? null,
      healthPct,
    };
    if (healthPct !== null && healthPct < 65) {
      score -= 10;
      checks.push({
        category: 'Batería',
        status: 'warning',
        title: `Desgaste de batería (${healthPct}% capacidad original)`,
        detail: `Ciclos registrados: ${battery.cycleCount ?? 'N/D'}.`,
      });
    }
  }

  const finalScore = Math.max(0, Math.min(100, score));
  const grade =
    finalScore >= 85 ? 'Excelente' : finalScore >= 70 ? 'Bueno' : finalScore >= 50 ? 'Atención' : 'Crítico';

  return {
    score: finalScore,
    grade,
    checkedAt: new Date().toISOString(),
    battery: batteryInfo,
    checks,
  };
}

function listSnapshots() {
  const snapshotsDir = ensureSnapshotsDir();
  const files = fs.readdirSync(snapshotsDir).filter((f) => f.endsWith('.json'));
  const items = [];
  for (const file of files) {
    try {
      const data = JSON.parse(fs.readFileSync(path.join(snapshotsDir, file), 'utf8'));
      items.push(data);
    } catch {
      // Ignorar corruptos
    }
  }
  items.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
  return items;
}

async function createSnapshot(label = '') {
  ensureSnapshotsDir();
  const [sistema, cpu, ram, disco, apps, startup, health] = await Promise.all([
    systemService.getSistema(false),
    systemService.getProcesador(false),
    systemService.getRam(false),
    systemService.getDisco(true),
    programsService.getInstalledApps(false).catch(() => ({ total: 0 })),
    startupService.getStartupApps().catch(() => ({ enabledCount: 0, total: 0 })),
    getHealthReport(),
  ]);

  const id = `snap-${Date.now()}`;
  const mainPart = (disco.particiones || [])[0] || {};
  const snapshot = {
    id,
    label: String(label || '').trim() || `Captura ${new Date().toLocaleString('es-ES')}`,
    createdAt: new Date().toISOString(),
    summary: {
      hostname: sistema.Host_name,
      os: sistema.Distribucion,
      cpu: cpu.Marca,
      ramTotal: ram.resumen.Memoria_Total,
      ramUsed: ram.resumen.Memoria_En_Uso,
      ramPercent: ram.resumen.Porcentaje_Uso,
      mainDiskMount: mainPart.Montaje || 'C:',
      mainDiskFree: mainPart.Disponible || 'N/D',
      mainDiskUsedPercent: mainPart.Porcentaje_Uso ?? 0,
      installedAppsCount: apps.total || 0,
      startupEnabledCount: startup.enabledCount || 0,
      healthScore: health.score,
    },
  };

  const snapshotsDir = ensureSnapshotsDir();
  fs.writeFileSync(path.join(snapshotsDir, `${id}.json`), JSON.stringify(snapshot, null, 2), 'utf8');
  return snapshot;
}

function deleteSnapshot(id) {
  if (!/^snap-\d+$/.test(String(id || ''))) {
    const err = new Error('ID de snapshot inválido.');
    err.status = 400;
    throw err;
  }
  const filePath = path.join(getSnapshotsDir(), `${id}.json`);
  if (!fs.existsSync(filePath)) {
    const err = new Error('Snapshot no encontrado.');
    err.status = 404;
    throw err;
  }
  fs.unlinkSync(filePath);
  return { success: true, id };
}

module.exports = {
  getHealthReport,
  listSnapshots,
  createSnapshot,
  deleteSnapshot,
};
