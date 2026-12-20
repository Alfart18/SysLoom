const express = require('express');
const pkg = require('../../package.json');
const systemService = require('../services/systemService');
const programsService = require('../services/programsService');
const processService = require('../services/processService');
const startupService = require('../services/startupService');
const cleanerService = require('../services/cleanerService');
const diskAnalyzerService = require('../services/diskAnalyzerService');
const driversService = require('../services/driversService');
const healthService = require('../services/healthService');
const doctorService = require('../services/doctorService');
const securityService = require('../services/securityService');
const updateService = require('../services/updateService');
const { generateReport, generateSpecCardMarkdown } = require('../services/reportService');

function asyncHandler(fn) {
  return (req, res) => {
    Promise.resolve(fn(req, res)).catch((err) => {
      const status = err.status || 500;
      res.status(status).json({
        error: true,
        message: err.message || 'Error interno al consultar el sistema',
      });
    });
  };
}

function shouldRefresh(req) {
  return req.query.refresh === 'true' || req.query.refresh === '1';
}

// Poller compartido para clientes SSE
const sseClients = new Set();
let sseTimer = null;
let sseBusy = false;

async function broadcastLiveMetrics() {
  if (sseBusy || sseClients.size === 0) return;
  sseBusy = true;
  try {
    const snapshot = await systemService.getLiveSnapshot();
    const payload = `data: ${JSON.stringify(snapshot)}\n\n`;
    for (const res of sseClients) {
      res.write(payload);
    }
  } catch (err) {
    const errPayload = `event: error\ndata: ${JSON.stringify({ message: err.message })}\n\n`;
    for (const res of sseClients) {
      res.write(errPayload);
    }
  } finally {
    sseBusy = false;
  }
}

function startSseLoop() {
  if (sseTimer) return;
  broadcastLiveMetrics();
  sseTimer = setInterval(broadcastLiveMetrics, 1500);
}

function stopSseLoopIfIdle() {
  if (sseClients.size === 0 && sseTimer) {
    clearInterval(sseTimer);
    sseTimer = null;
  }
}

function createApiRouter() {
  const router = express.Router();

  router.get('/health', (req, res) => {
    res.json({
      app: 'SysLoom',
      version: pkg.version,
      status: 'ok',
      timestamp: new Date().toISOString(),
    });
  });

  // Comprobación de actualizaciones contra GitHub Releases (cacheada 6h)
  router.get('/update-check', asyncHandler(async (req, res) => {
    res.json(await updateService.checkForUpdates(shouldRefresh(req)));
  }));

  // Tarjeta compacta de especificaciones en Markdown (GitHub / Discord / Reddit)
  router.get('/spec-card', asyncHandler(async (req, res) => {
    res.json({
      markdown: await generateSpecCardMarkdown(),
      generatedAt: new Date().toISOString(),
    });
  }));

  // 12 módulos clásicos de diagnóstico
  router.get('/sistema', asyncHandler(async (req, res) => {
    res.json(await systemService.getSistema(shouldRefresh(req)));
  }));

  router.get('/procesador', asyncHandler(async (req, res) => {
    res.json(await systemService.getProcesador(shouldRefresh(req)));
  }));

  router.get('/placa', asyncHandler(async (req, res) => {
    res.json(await systemService.getPlaca(shouldRefresh(req)));
  }));

  router.get('/bios', asyncHandler(async (req, res) => {
    res.json(await systemService.getBios(shouldRefresh(req)));
  }));

  router.get('/ram', asyncHandler(async (req, res) => {
    res.json(await systemService.getRam(shouldRefresh(req)));
  }));

  router.get('/disco', asyncHandler(async (req, res) => {
    res.json(await systemService.getDisco(shouldRefresh(req)));
  }));

  router.get('/graficos', asyncHandler(async (req, res) => {
    res.json(await systemService.getGraficos(shouldRefresh(req)));
  }));

  router.get('/red', asyncHandler(async (req, res) => {
    res.json(await systemService.getRed(shouldRefresh(req)));
  }));

  router.get('/wifi', asyncHandler(async (req, res) => {
    res.json(await systemService.getWifi(shouldRefresh(req)));
  }));

  router.get('/usb', asyncHandler(async (req, res) => {
    res.json(await systemService.getUsb(shouldRefresh(req)));
  }));

  // Procesos + Acciones seguras (Detener / Reiniciar) + Puertos abiertos
  router.get('/procesos', asyncHandler(async (req, res) => {
    res.json(await systemService.getProcesos());
  }));

  router.post('/procesos/kill', asyncHandler(async (req, res) => {
    res.json(await processService.killProcess(req.body?.pid));
  }));

  router.post('/procesos/restart', asyncHandler(async (req, res) => {
    res.json(await processService.restartProcess(req.body?.pid));
  }));

  router.get('/puertos', asyncHandler(async (req, res) => {
    res.json(await processService.getOpenPorts());
  }));

  // Programas: runtimes + aplicaciones reales instaladas + desinstalador seguro
  router.get('/programas/runtimes', asyncHandler(async (req, res) => {
    res.json(await systemService.getDevRuntimes(shouldRefresh(req)));
  }));

  router.get('/programas/installed', asyncHandler(async (req, res) => {
    res.json(await programsService.getInstalledApps(shouldRefresh(req)));
  }));

  router.post('/programas/uninstall', asyncHandler(async (req, res) => {
    res.json(await programsService.launchUninstaller(req.body?.id));
  }));

  // Gestor de aplicaciones de inicio (Startup)
  router.get('/startup', asyncHandler(async (req, res) => {
    res.json(await startupService.getStartupApps());
  }));

  router.post('/startup/toggle', asyncHandler(async (req, res) => {
    res.json(await startupService.toggleStartupApp(req.body?.id));
  }));

  // Limpiador seguro de espacio y cachés
  router.get('/cleaner/scan', asyncHandler(async (req, res) => {
    res.json(await cleanerService.scanCleanerTargets());
  }));

  router.post('/cleaner/clean', asyncHandler(async (req, res) => {
    res.json(await cleanerService.cleanTargets(req.body?.ids));
  }));

  // Analizador de archivos grandes y carpetas pesadas (directorios de usuario permitidos)
  router.get('/cleaner/large-files', asyncHandler(async (req, res) => {
    res.json(
      await diskAnalyzerService.scanLargeFiles({
        target: req.query.target,
        minSizeMB: req.query.minSizeMB,
      })
    );
  }));

  router.post('/cleaner/reveal', asyncHandler(async (req, res) => {
    res.json(await diskAnalyzerService.revealFileLocation(req.body?.id));
  }));

  // Controladores y actualizaciones (Drivers + winget + Windows Update)
  router.get('/drivers', asyncHandler(async (req, res) => {
    res.json(await driversService.getSystemDrivers(shouldRefresh(req)));
  }));

  router.get('/drivers/updates', asyncHandler(async (req, res) => {
    res.json(await driversService.getAvailableUpdates(shouldRefresh(req)));
  }));

  router.post('/drivers/upgrade', asyncHandler(async (req, res) => {
    res.json(await driversService.upgradePackage(req.body?.id));
  }));

  router.post('/drivers/open-tool', asyncHandler(async (req, res) => {
    res.json(driversService.openWindowsSystemTool(req.body?.tool));
  }));

  // PC Doctor (Auditoría integral y reparación segura en 1 clic)
  router.get('/doctor/audit', asyncHandler(async (req, res) => {
    res.json(await doctorService.runDoctorAudit());
  }));

  router.post('/doctor/fix', asyncHandler(async (req, res) => {
    const cleanerIds = Array.isArray(req.body?.cleanerIds) ? req.body.cleanerIds : [];
    res.json(await doctorService.applyDoctorFixes({ cleanerIds }));
  }));

  // Centro de Seguridad (Windows Defender, Firewall, auditoría local y firma/SHA-256)
  router.get('/security/status', asyncHandler(async (req, res) => {
    res.json(await securityService.getSecurityStatus());
  }));

  router.get('/security/audit', asyncHandler(async (req, res) => {
    res.json(await securityService.auditSuspiciousActivity());
  }));

  router.get('/security/scan-state', (req, res) => {
    res.json(securityService.getScanState());
  });

  router.post('/security/quick-scan', asyncHandler(async (req, res) => {
    res.json(securityService.startQuickScan());
  }));

  router.post('/security/update-signatures', asyncHandler(async (req, res) => {
    res.json(await securityService.updateDefenderSignatures());
  }));

  router.post('/security/inspect', asyncHandler(async (req, res) => {
    res.json(await securityService.inspectExecutableById(req.body?.id));
  }));

  router.post('/security/open-defender', asyncHandler(async (req, res) => {
    res.json(securityService.openWindowsSecurity());
  }));

  // Salud del equipo (Health Score) y Snapshots históricos
  router.get('/health-check', asyncHandler(async (req, res) => {
    res.json(await healthService.getHealthReport());
  }));

  router.get('/snapshots', asyncHandler(async (req, res) => {
    res.json({ snapshots: healthService.listSnapshots() });
  }));

  router.post('/snapshots', asyncHandler(async (req, res) => {
    const snap = await healthService.createSnapshot(req.body?.label);
    res.status(201).json(snap);
  }));

  router.delete('/snapshots/:id', asyncHandler(async (req, res) => {
    res.json(healthService.deleteSnapshot(req.params.id));
  }));

  // Exportación de reportes (JSON / CSV / Markdown / HTML imprimible a PDF)
  router.get('/report', asyncHandler(async (req, res) => {
    const format = req.query.format || 'json';
    const report = await generateReport(format);
    res.setHeader('Content-Type', report.contentType);
    if (!report.inline) {
      res.setHeader('Content-Disposition', `attachment; filename="${report.filename}"`);
    }
    res.send(report.body);
  }));

  // Telemetría en tiempo real vía Server-Sent Events (SSE)
  router.get('/live', (req, res) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    res.write(`event: connected\ndata: ${JSON.stringify({ status: 'connected' })}\n\n`);
    sseClients.add(res);
    startSseLoop();

    req.on('close', () => {
      sseClients.delete(res);
      stopSseLoopIfIdle();
    });
  });

  return router;
}

/**
 * Compatibilidad con rutas heredadas de v1 (/DS/...)
 */
function createLegacyRouter() {
  const router = express.Router();
  router.get('/sistema', asyncHandler(async (req, res) => res.json([await systemService.getSistema()])));
  router.get('/procesador', asyncHandler(async (req, res) => res.json([await systemService.getProcesador()])));
  router.get('/placa', asyncHandler(async (req, res) => res.json([await systemService.getPlaca()])));
  router.get('/bios', asyncHandler(async (req, res) => res.json([await systemService.getBios()])));
  router.get('/RAM', asyncHandler(async (req, res) => res.json([(await systemService.getRam()).resumen])));
  router.get('/disco', asyncHandler(async (req, res) => res.json((await systemService.getDisco()).fisicos)));
  router.get('/graficos', asyncHandler(async (req, res) => res.json(await systemService.getGraficos())));
  router.get('/red', asyncHandler(async (req, res) => res.json(await systemService.getRed())));
  router.get('/wifi', asyncHandler(async (req, res) => res.json((await systemService.getWifi()).disponibles)));
  router.get('/usb', asyncHandler(async (req, res) => res.json(await systemService.getUsb())));
  router.get('/procesos', asyncHandler(async (req, res) => res.json(await systemService.getProcesos())));
  router.get('/programas', asyncHandler(async (req, res) => res.json(await systemService.getDevRuntimes())));
  return router;
}

module.exports = { createApiRouter, createLegacyRouter };
