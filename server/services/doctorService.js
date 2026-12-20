const healthService = require('./healthService');
const cleanerService = require('./cleanerService');
const startupService = require('./startupService');
const driversService = require('./driversService');
const processService = require('./processService');

const SEVERITY_ORDER = {
  high: 0,
  medium: 1,
  low: 2,
};

function roundMB(value) {
  const num = Number(value);
  if (!Number.isFinite(num) || num < 0) return 0;
  return Number(num.toFixed(2));
}

function getSafeCleanerCategories(scanResult) {
  const categories = Array.isArray(scanResult?.categories) ? scanResult.categories : [];
  return categories.filter((cat) => Boolean(cat?.canClean) && cat?.risk === 'Seguro');
}

function getHealthAlerts(healthReport) {
  const checks = Array.isArray(healthReport?.checks) ? healthReport.checks : [];
  return checks.filter((c) => c?.status === 'critical' || c?.status === 'warning');
}

/**
 * Ejecuta una auditoría integral de solo lectura del sistema (PC Doctor).
 * Solo expone IDs allowlisted y seguros para acciones de limpieza.
 */
async function runDoctorAudit() {
  const startedAt = Date.now();

  const [healthRes, cleanerRes, startupRes, driversRes, portsRes] = await Promise.allSettled([
    healthService.getHealthReport(),
    cleanerService.scanCleanerTargets(),
    startupService.getStartupApps(),
    driversService.getSystemDrivers(false),
    processService.getOpenPorts(),
  ]);

  const healthData = healthRes.status === 'fulfilled' && healthRes.value ? healthRes.value : {};
  const cleanerData = cleanerRes.status === 'fulfilled' && cleanerRes.value ? cleanerRes.value : {};
  const startupData = startupRes.status === 'fulfilled' && startupRes.value ? startupRes.value : {};
  const driversData = driversRes.status === 'fulfilled' && driversRes.value ? driversRes.value : {};
  const portsData = portsRes.status === 'fulfilled' && portsRes.value ? portsRes.value : {};

  const healthScore = typeof healthData.score === 'number' ? healthData.score : 0;
  const healthGrade = healthData.grade || 'Desconocido';
  const healthAlerts = getHealthAlerts(healthData);

  const safeCategoriesRaw = getSafeCleanerCategories(cleanerData);
  const safeIds = safeCategoriesRaw.map((c) => c.id);
  const safeCategories = safeCategoriesRaw.map((c) => ({
    id: c.id,
    name: c.name,
    sizeMB: roundMB(c.sizeMB),
    files: Number(c.files) || 0,
    risk: c.risk,
  }));
  const reclaimableMB = roundMB(cleanerData.totalMB);
  const safeReclaimableMB = roundMB(
    safeCategories.reduce((sum, c) => sum + (Number(c.sizeMB) || 0), 0)
  );

  const startupTotalCount = Number(startupData.total) || 0;
  const startupEnabledCount = Number(startupData.enabledCount) || 0;

  const driversTotalCount = Number(driversData.total) || 0;
  const driversOutdatedCount = Number(driversData.outdatedCount) || 0;

  const listeningCount = Number(portsData.listening) || 0;

  const recommendations = [];

  if (safeIds.length > 0 && safeReclaimableMB > 0) {
    const severity = safeReclaimableMB >= 500 ? 'high' : safeReclaimableMB >= 100 ? 'medium' : 'low';
    recommendations.push({
      id: 'clean_temp',
      severity,
      category: 'storage',
      titleEs: `Liberar ${safeReclaimableMB} MB en cachés y temporales seguros`,
      titleEn: `Reclaim ${safeReclaimableMB} MB in safe caches & temp files`,
      detailEs: `Se detectaron ${safeIds.length} categoría(s) marcadas como "Seguro" listas para limpiar sin afectar tus archivos personales.`,
      detailEn: `Found ${safeIds.length} safe-rated cleaner category(ies) ready to clear without touching personal files.`,
      actionType: 'clean',
      actionTarget: safeIds,
    });
  }

  if (startupEnabledCount > 8) {
    const severity = startupEnabledCount > 12 ? 'high' : 'medium';
    recommendations.push({
      id: 'startup_trim',
      severity,
      category: 'startup',
      titleEs: `Revisar ${startupEnabledCount} aplicaciones activas al inicio`,
      titleEn: `Review ${startupEnabledCount} enabled startup apps`,
      detailEs: 'Deshabilitar programas innecesarios al arrancar reduce el uso de RAM y acelera el inicio del equipo.',
      detailEn: 'Disabling unnecessary startup entries reduces RAM usage and speeds up boot time.',
      actionType: 'navigate',
      actionTarget: '/startup',
    });
  }

  if (driversOutdatedCount > 0) {
    const severity = driversOutdatedCount >= 10 ? 'high' : driversOutdatedCount >= 5 ? 'medium' : 'low';
    recommendations.push({
      id: 'drivers_review',
      severity,
      category: 'drivers',
      titleEs: `Auditar ${driversOutdatedCount} controlador(es) con más de 3 años`,
      titleEn: `Audit ${driversOutdatedCount} driver(s) older than 3 years`,
      detailEs: 'Verifica si existen actualizaciones oficiales en Windows Update o desde el panel de Controladores.',
      detailEn: 'Check whether official updates are available through Windows Update or the Drivers panel.',
      actionType: 'navigate',
      actionTarget: '/drivers',
    });
  }

  if (healthAlerts.length > 0) {
    const hasCritical = healthAlerts.some((a) => a.status === 'critical');
    recommendations.push({
      id: 'health_alerts',
      severity: hasCritical ? 'high' : 'medium',
      category: 'health',
      titleEs: `Atender ${healthAlerts.length} alerta(s) de salud del sistema`,
      titleEn: `Address ${healthAlerts.length} system health alert(s)`,
      detailEs: healthAlerts[0]?.title || 'Revisa el diagnóstico de salud para ver los detalles recomendados.',
      detailEn: 'Review the Health report to inspect the flagged components and guidance.',
      actionType: 'navigate',
      actionTarget: '/health',
    });
  }

  if (listeningCount >= 20) {
    recommendations.push({
      id: 'ports_review',
      severity: 'low',
      category: 'ports',
      titleEs: `Inspeccionar ${listeningCount} puertos en escucha`,
      titleEn: `Inspect ${listeningCount} listening network ports`,
      detailEs: 'Hay varios servicios escuchando en red; revisa que solo permanezcan activos los necesarios.',
      detailEn: 'Several services are listening on network ports; verify only expected ones remain active.',
      actionType: 'navigate',
      actionTarget: '/live',
    });
  }

  recommendations.sort((a, b) => (SEVERITY_ORDER[a.severity] ?? 9) - (SEVERITY_ORDER[b.severity] ?? 9));

  return {
    checkedAt: new Date().toISOString(),
    health: {
      score: healthScore,
      grade: healthGrade,
      alertsCount: healthAlerts.length,
      topAlerts: healthAlerts.slice(0, 5),
    },
    storage: {
      reclaimableMB,
      safeReclaimableMB,
      safeCategories,
      safeIds,
    },
    startup: {
      totalCount: startupTotalCount,
      enabledCount: startupEnabledCount,
    },
    drivers: {
      totalCount: driversTotalCount,
      outdatedCount: driversOutdatedCount,
    },
    ports: {
      listeningCount,
    },
    recommendations,
    durationMs: Date.now() - startedAt,
  };
}

/**
 * Aplica únicamente reparaciones de limpieza allowlisted y marcadas como "Seguro".
 * Nunca ejecuta comandos arbitrarios ni acepta rutas del cliente.
 */
async function applyDoctorFixes({ cleanerIds = [] } = {}) {
  const [beforeHealthRes, beforeCleanerRes] = await Promise.allSettled([
    healthService.getHealthReport(),
    cleanerService.scanCleanerTargets(),
  ]);

  const beforeHealth = beforeHealthRes.status === 'fulfilled' && beforeHealthRes.value ? beforeHealthRes.value : {};
  const beforeCleaner = beforeCleanerRes.status === 'fulfilled' && beforeCleanerRes.value ? beforeCleanerRes.value : {};

  const safeCategories = getSafeCleanerCategories(beforeCleaner);
  const safeIdSet = new Set(safeCategories.map((c) => c.id));

  const requestedIds = Array.isArray(cleanerIds) ? cleanerIds : [];
  const validIds = [...new Set(requestedIds.filter((id) => typeof id === 'string' && safeIdSet.has(id)))];

  let cleanedSummary = null;
  if (validIds.length > 0) {
    cleanedSummary = await cleanerService.cleanTargets(validIds);
  }

  const [afterHealthRes, afterCleanerRes] = await Promise.allSettled([
    healthService.getHealthReport(),
    cleanerService.scanCleanerTargets(),
  ]);

  const afterHealth = afterHealthRes.status === 'fulfilled' && afterHealthRes.value ? afterHealthRes.value : {};
  const afterCleaner = afterCleanerRes.status === 'fulfilled' && afterCleanerRes.value ? afterCleanerRes.value : {};

  const before = {
    score: typeof beforeHealth.score === 'number' ? beforeHealth.score : 0,
    grade: beforeHealth.grade || 'Desconocido',
    reclaimableMB: roundMB(beforeCleaner.totalMB),
  };

  const after = {
    score: typeof afterHealth.score === 'number' ? afterHealth.score : before.score,
    grade: afterHealth.grade || before.grade,
    reclaimableMB: roundMB(afterCleaner.totalMB),
  };

  const freedMB = cleanedSummary
    ? roundMB(cleanedSummary.freedMB)
    : roundMB(Math.max(0, before.reclaimableMB - after.reclaimableMB));
  const scoreDelta = after.score - before.score;

  const message =
    validIds.length === 0
      ? 'No había categorías seguras elegibles para limpiar en esta ejecución.'
      : cleanedSummary?.message ||
        `Reparación completada: se liberaron ${freedMB} MB en ${validIds.length} categoría(s) segura(s).`;

  return {
    before,
    after,
    freedMB,
    scoreDelta,
    cleanedSummary,
    message,
    completedAt: new Date().toISOString(),
  };
}

module.exports = {
  runDoctorAudit,
  applyDoctorFixes,
};
