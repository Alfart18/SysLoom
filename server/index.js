const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const { createApiRouter, createLegacyRouter } = require('./routes/api');

function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.use('/api', createApiRouter());
  app.use('/DS', createLegacyRouter());

  const webDistDir = path.join(__dirname, '..', 'web', 'dist');
  if (fs.existsSync(webDistDir)) {
    app.use(express.static(webDistDir));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api') || req.path.startsWith('/DS')) {
        return next();
      }
      res.sendFile(path.join(webDistDir, 'index.html'));
    });
  } else {
    app.get('/', (req, res) => {
      res.json({
        app: 'SysLoom API v2.0.0',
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

  return app;
}

function startServer({ port = Number(process.env.PORT) || 3000, host = process.env.HOST || '127.0.0.1' } = {}) {
  const app = createApp();
  return new Promise((resolve) => {
    const server = app.listen(port, host, () => {
      const url = `http://${host === '0.0.0.0' ? 'localhost' : host}:${port}`;
      console.log('');
      console.log('  ╔══════════════════════════════════════════════╗');
      console.log('  ║            SysLoom v2.1.0  [ACTIVO]          ║');
      console.log('  ╠══════════════════════════════════════════════╣');
      console.log(`  ║  Web UI & API : ${url.padEnd(28)} ║`);
      console.log(`  ║  Live SSE     : ${(url + '/api/live').padEnd(28)} ║`);
      console.log('  ║  Modo seguro  : Solo acceso local (127.0.0.1)║');
      console.log('  ╚══════════════════════════════════════════════╝');
      console.log('');
      resolve({ server, url });
    });
  });
}

if (require.main === module) {
  startServer();
}

module.exports = { createApp, startServer };
