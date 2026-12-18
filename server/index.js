const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const http = require('http');
const { createApiRouter, createLegacyRouter } = require('./routes/api');
const pkg = require('../package.json');

function createApp({ webDistDir } = {}) {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.use('/api', createApiRouter());
  app.use('/DS', createLegacyRouter());

  const resolvedWebDist = webDistDir || path.join(__dirname, '..', 'web', 'dist');
  if (fs.existsSync(resolvedWebDist)) {
    app.use(express.static(resolvedWebDist));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api') || req.path.startsWith('/DS')) {
        return next();
      }
      res.sendFile(path.join(resolvedWebDist, 'index.html'));
    });
  } else {
    app.get('/', (req, res) => {
      res.json({
        app: `SysLoom API v${pkg.version}`,
        message: 'La API está activa. Ejecuta "npm run build:web" para servir la interfaz web integrada.',
        endpoints: [
          '/api/health',
          '/api/live',
          '/api/sistema',
          '/api/procesador',
          '/api/placa',
          '/api/bios',
          '/api/ram',
          '/api/disco',
          '/api/graficos',
          '/api/red',
          '/api/wifi',
          '/api/usb',
          '/api/procesos',
          '/api/programas/installed',
          '/api/programas/runtimes',
          '/api/report?format=json|csv|md',
        ],
      });
    });
  }

  app.use((req, res) => {
    res.status(404).json({
      error: 'Endpoint no encontrado',
      path: req.originalUrl,
    });
  });

  return app;
}

function listenWithFallback(app, { port, host, maxRetries = 20 }) {
  return new Promise((resolve, reject) => {
    let attempt = 0;

    function tryListen(targetPort) {
      const server = http.createServer(app);

      server.once('error', (err) => {
        if (err.code === 'EADDRINUSE' && targetPort !== 0 && attempt < maxRetries) {
          attempt += 1;
          tryListen(targetPort + 1);
        } else {
          reject(err);
        }
      });

      server.once('listening', () => {
        const address = server.address();
        const actualPort = typeof address === 'object' && address ? address.port : targetPort;
        resolve({ server, port: actualPort });
      });

      server.listen(targetPort, host);
    }

    tryListen(port);
  });
}

async function startServer({
  port = Number(process.env.PORT) || 3000,
  host = process.env.HOST || '127.0.0.1',
  silent = false,
  webDistDir,
} = {}) {
  const app = createApp({ webDistDir });
  const { server, port: actualPort } = await listenWithFallback(app, { port, host });
  const url = `http://${host === '0.0.0.0' ? 'localhost' : host}:${actualPort}`;

  if (!silent) {
    const versionLabel = `SysLoom v${pkg.version}  [ACTIVO]`;
    console.log('');
    console.log('  ╔══════════════════════════════════════════════╗');
    console.log(`  ║          ${versionLabel.padEnd(35)} ║`);
    console.log('  ╠══════════════════════════════════════════════╣');
    console.log(`  ║  Web UI & API : ${url.padEnd(28)} ║`);
    console.log(`  ║  Live SSE     : ${(url + '/api/live').padEnd(28)} ║`);
    console.log('  ║  Modo seguro  : Solo acceso local (127.0.0.1)║');
    console.log('  ╚══════════════════════════════════════════════╝');
    if (port !== 0 && actualPort !== port) {
      console.log(`  ℹ El puerto ${port} estaba ocupado. SysLoom inició automáticamente en ${actualPort}.`);
    }
    console.log('');
  }

  return { server, url, port: actualPort };
}

if (require.main === module) {
  startServer().catch((err) => {
    console.error('Error iniciando SysLoom:', err.message);
    process.exit(1);
  });
}

module.exports = { createApp, startServer };
