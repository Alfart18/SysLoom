#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const { startServer } = require('../server');
const { runInteractiveCli } = require('../cli/menu');
const { generateReport } = require('../server/services/reportService');
const pkg = require('../package.json');

function openBrowser(url) {
  try {
    if (process.platform === 'win32') {
      spawn('cmd', ['/c', 'start', '', url], { detached: true, stdio: 'ignore' }).unref();
    } else if (process.platform === 'darwin') {
      spawn('open', [url], { detached: true, stdio: 'ignore' }).unref();
    } else {
      spawn('xdg-open', [url], { detached: true, stdio: 'ignore' }).unref();
    }
  } catch {
    // Si falla la apertura automática, la URL ya está impresa en consola.
  }
}

function printHelp() {
  console.log(`
SysLoom v${pkg.version} — Suite de Diagnóstico, Telemetría en Vivo y Mantenimiento del Sistema

Uso:
  sysloom                       Inicia la interfaz web y abre el navegador automáticamente
  sysloom --web [--port 3000]   Inicia el servidor web + API en el puerto indicado (o siguiente libre)
  sysloom --no-open             Inicia el servidor sin abrir el navegador automáticamente
  sysloom --cli                 Abre el menú interactivo en consola
  sysloom --export <fmt>        Exporta un reporte completo (fmt: json | csv | md)
  sysloom --help                Muestra esta ayuda

Ejemplos:
  npm start
  npm run cli
  node bin/sysloom.js --export csv
`);
}

async function main() {
  const args = process.argv.slice(2);

  if (args.includes('--help') || args.includes('-h')) {
    printHelp();
    return;
  }

  if (args.includes('--cli')) {
    await runInteractiveCli();
    return;
  }

  const exportIdx = args.indexOf('--export');
  if (exportIdx !== -1) {
    const format = args[exportIdx + 1] || 'json';
    const outIdx = args.indexOf('--out');
    const customOut = outIdx !== -1 ? args[outIdx + 1] : null;
    console.log(`Generando reporte SysLoom (${format.toUpperCase()})...`);
    const report = await generateReport(format);
    const outPath = path.resolve(process.cwd(), customOut || report.filename);
    fs.writeFileSync(outPath, report.body, 'utf8');
    console.log(`Reporte generado correctamente: ${outPath}`);
    return;
  }

  const portIdx = args.indexOf('--port');
  const port = portIdx !== -1 && args[portIdx + 1] ? Number(args[portIdx + 1]) : Number(process.env.PORT) || 3000;
  const host = process.env.HOST || '127.0.0.1';
  const shouldOpen = !args.includes('--no-open');

  const { url } = await startServer({ port, host });
  if (shouldOpen) {
    openBrowser(url);
  }
}

main().catch((err) => {
  console.error('Error en SysLoom:', err.message);
  process.exit(1);
});
