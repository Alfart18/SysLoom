const fs = require('fs');
const path = require('path');
const { select } = require('@inquirer/prompts');
const systemService = require('../server/services/systemService');
const programsService = require('../server/services/programsService');
const { generateReport } = require('../server/services/reportService');

const C = {
  reset: '\x1b[0m',
  bold: '\x1b[1m',
  amber: '\x1b[33m',
  lime: '\x1b[92m',
  cyan: '\x1b[36m',
  dim: '\x1b[90m',
  white: '\x1b[97m',
};

function printHeader() {
  console.log('');
  console.log(`${C.amber}${C.bold}╔══════════════════════════════════════════════════╗${C.reset}`);
  console.log(`${C.amber}${C.bold}║            SysLoom CLI v2.1.0  [OSS]             ║${C.reset}`);
  console.log(`${C.amber}${C.bold}╚══════════════════════════════════════════════════╝${C.reset}`);
  console.log('');
}

async function withSpinner(text, fn) {
  const frames = ['⠋', '⠙', '⠹', '⠸', '⠼', '⠴', '⠦', '⠧', '⠇', '⠏'];
  let idx = 0;
  const timer = setInterval(() => {
    process.stdout.write(`\r${C.amber}${frames[idx++ % frames.length]}${C.reset} ${C.dim}${text}${C.reset}`);
  }, 80);

  try {
    const result = await fn();
    clearInterval(timer);
    process.stdout.write('\r' + ' '.repeat(text.length + 6) + '\r');
    return result;
  } catch (err) {
    clearInterval(timer);
    process.stdout.write('\r' + ' '.repeat(text.length + 6) + '\r');
    throw err;
  }
}

function printKeyValues(title, obj) {
  console.log(`\n${C.amber}${C.bold}=== ${title} ===${C.reset}`);
  for (const [k, v] of Object.entries(obj || {})) {
    const label = k.replace(/_/g, ' ').padEnd(22);
    console.log(`  ${C.lime}${label}${C.reset} ${C.white}${v ?? 'N/D'}${C.reset}`);
  }
}

function printList(title, items) {
  console.log(`\n${C.amber}${C.bold}=== ${title} (${items.length}) ===${C.reset}`);
  if (!items.length) {
    console.log(`  ${C.dim}No se detectaron elementos.${C.reset}`);
    return;
  }
  items.forEach((item, idx) => {
    console.log(`\n  ${C.cyan}#${idx + 1}${C.reset}`);
    for (const [k, v] of Object.entries(item)) {
      const label = k.replace(/_/g, ' ').padEnd(20);
      console.log(`    ${C.lime}${label}${C.reset} ${C.white}${v ?? 'N/D'}${C.reset}`);
    }
  });
}

async function runInteractiveCli() {
  printHeader();

  while (true) {
    const choice = await select({
      message: 'Selecciona un módulo de SysLoom:',
      choices: [
        { name: 'Sistema Operativo', value: 'sistema' },
        { name: 'Procesador (CPU)', value: 'procesador' },
        { name: 'Placa Madre', value: 'placa' },
        { name: 'Memoria RAM', value: 'ram' },
        { name: 'Almacenamiento y Discos', value: 'disco' },
        { name: 'Gráficos y Monitores', value: 'graficos' },
        { name: 'BIOS / UEFI', value: 'bios' },
        { name: 'Interfaces de Red', value: 'red' },
        { name: 'Redes Wi-Fi', value: 'wifi' },
        { name: 'Dispositivos USB', value: 'usb' },
        { name: 'Procesos y Carga Actual', value: 'procesos' },
        { name: 'Programas Instalados & Runtimes', value: 'programas' },
        { name: 'Exportar Reporte Completo (JSON / CSV / MD)', value: 'export' },
        { name: 'Salir', value: 'exit' },
      ],
    });

    if (choice === 'exit') {
      console.log(`\n${C.amber}Hasta pronto — SysLoom.${C.reset}\n`);
      break;
    }

    try {
      if (choice === 'sistema') {
        const data = await withSpinner('Consultando Sistema Operativo...', () => systemService.getSistema());
        printKeyValues('SISTEMA OPERATIVO', data);
      } else if (choice === 'procesador') {
        const data = await withSpinner('Consultando Procesador...', () => systemService.getProcesador());
        printKeyValues('PROCESADOR (CPU)', data);
      } else if (choice === 'placa') {
        const data = await withSpinner('Consultando Placa Madre...', () => systemService.getPlaca());
        printKeyValues('PLACA MADRE', data);
      } else if (choice === 'bios') {
        const data = await withSpinner('Consultando BIOS...', () => systemService.getBios());
        printKeyValues('BIOS / UEFI', data);
      } else if (choice === 'ram') {
        const data = await withSpinner('Consultando Memoria RAM...', () => systemService.getRam());
        printKeyValues('MEMORIA RAM (RESUMEN)', data.resumen);
        printList('MÓDULOS FÍSICOS', data.modulos);
      } else if (choice === 'disco') {
        const data = await withSpinner('Consultando Discos...', () => systemService.getDisco());
        printList('UNIDADES FÍSICAS', data.fisicos);
        printList('PARTICIONES', data.particiones);
      } else if (choice === 'graficos') {
        const data = await withSpinner('Consultando Gráficos...', () => systemService.getGraficos());
        printList('CONTROLADORES GPU', data.controladores);
        printList('MONITORES', data.monitores);
      } else if (choice === 'red') {
        const data = await withSpinner('Consultando Interfaces de Red...', () => systemService.getRed());
        printList('INTERFACES DE RED', data);
      } else if (choice === 'wifi') {
        const data = await withSpinner('Escaneando Wi-Fi...', () => systemService.getWifi());
        printList('CONEXIÓN WI-FI ACTIVA', data.conectadas);
        printList('REDES WI-FI DETECTADAS', data.disponibles);
      } else if (choice === 'usb') {
        const data = await withSpinner('Escaneando Dispositivos USB...', () => systemService.getUsb());
        printList('DISPOSITIVOS USB', data);
      } else if (choice === 'procesos') {
        const data = await withSpinner('Consultando Procesos...', () => systemService.getProcesos());
        printKeyValues('CARGA DE CPU', {
          Carga_Actual: `${data.cpu.Carga_Actual}%`,
          Carga_Usuario: `${data.cpu.Carga_Usuario}%`,
          Carga_Sistema: `${data.cpu.Carga_Sistema}%`,
        });
        printKeyValues('RESUMEN DE PROCESOS', data.resumenProcesos);
        printList('TOP 10 PROCESOS', data.lista.slice(0, 10));
      } else if (choice === 'programas') {
        const [runtimes, apps] = await withSpinner('Escaneando programas y runtimes...', () =>
          Promise.all([systemService.getDevRuntimes(), programsService.getInstalledApps()])
        );
        const installedRuntimes = runtimes.filter((r) => r.instalado);
        printList('ENTORNOS DE DESARROLLO DETECTADOS', installedRuntimes);
        console.log(`\n${C.amber}${C.bold}=== APLICACIONES INSTALADAS (${apps.total}) — Primeras 25 ===${C.reset}`);
        apps.apps.slice(0, 25).forEach((a) => {
          console.log(`  ${C.lime}•${C.reset} ${C.white}${a.name}${C.reset} ${C.dim}(${a.version}) — ${a.publisher}${C.reset}`);
        });
      } else if (choice === 'export') {
        const format = await select({
          message: 'Formato del reporte:',
          choices: [
            { name: 'CSV (compatible con Excel)', value: 'csv' },
            { name: 'JSON (datos estructurados)', value: 'json' },
            { name: 'Markdown (documentación)', value: 'md' },
          ],
        });
        const report = await withSpinner(`Generando reporte ${format.toUpperCase()}...`, () =>
          generateReport(format)
        );
        const outPath = path.resolve(process.cwd(), report.filename);
        fs.writeFileSync(outPath, report.body, 'utf8');
        console.log(`\n${C.lime}Reporte guardado en:${C.reset} ${C.white}${outPath}${C.reset}`);
      }
    } catch (err) {
      console.error(`\nError: ${err.message}`);
    }

    console.log('');
  }
}

module.exports = { runInteractiveCli };
