const {
  getFullInventory,
  getSistema,
  getProcesador,
  getRam,
  getGraficos,
  getDisco,
  getPlaca,
  getBios,
} = require('./systemService');
const { getInstalledApps } = require('./programsService');
const pkg = require('../../package.json');

function escapeCsv(val) {
  const s = val === null || val === undefined ? '' : String(val);
  if (/[",\n\r]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function escapeHtml(val) {
  return String(val ?? 'N/D')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function flattenObject(prefix, obj, rows) {
  if (!obj || typeof obj !== 'object') return;
  for (const [k, v] of Object.entries(obj)) {
    if (Array.isArray(v)) {
      v.forEach((item, idx) => {
        if (item && typeof item === 'object') {
          flattenObject(`${prefix} [${idx + 1}]`, item, rows);
        } else {
          rows.push([prefix, `${k} [${idx + 1}]`, item]);
        }
      });
    } else if (v && typeof v === 'object') {
      flattenObject(`${prefix} - ${k}`, v, rows);
    } else {
      rows.push([prefix, k, v]);
    }
  }
}

function toCsv(inventory, appsData) {
  const rows = [['Categoria', 'Campo', 'Valor']];
  flattenObject('Sistema Operativo', inventory.sistema, rows);
  flattenObject('Procesador', inventory.procesador, rows);
  flattenObject('Placa Madre', inventory.placa, rows);
  flattenObject('BIOS', inventory.bios, rows);
  flattenObject('RAM', inventory.ram, rows);
  flattenObject('Discos', inventory.disco, rows);
  flattenObject('Graficos', inventory.graficos, rows);
  flattenObject('Red', { interfaces: inventory.red }, rows);
  flattenObject('Wi-Fi', inventory.wifi, rows);
  flattenObject('USB', { dispositivos: inventory.usb }, rows);

  (inventory.runtimes || [])
    .filter((r) => r.instalado)
    .forEach((r) => rows.push(['Runtimes Dev', r.nombre, r.version]));

  (appsData?.apps || []).forEach((a) => {
    rows.push([
      'Programas Instalados',
      a.name,
      `${a.version} | ${a.publisher} | ${a.sizeMB ? `${a.sizeMB} MB` : 'N/D'}`,
    ]);
  });

  return '\uFEFF' + rows.map((r) => r.map(escapeCsv).join(',')).join('\r\n');
}

function toMarkdown(inventory, appsData) {
  const lines = [];
  lines.push(`# Reporte de Sistema — SysLoom`);
  lines.push(`- **Generado:** ${inventory.generadoEn}`);
  lines.push(`- **Equipo:** ${inventory.sistema.Host_name} (${inventory.sistema.Distribucion})`);
  lines.push('');

  const addSection = (title, obj) => {
    lines.push(`## ${title}`);
    lines.push('| Campo | Valor |');
    lines.push('| --- | --- |');
    for (const [k, v] of Object.entries(obj || {})) {
      lines.push(`| ${k.replace(/_/g, ' ')} | ${v ?? 'N/D'} |`);
    }
    lines.push('');
  };

  addSection('Sistema Operativo', inventory.sistema);
  addSection('Procesador', inventory.procesador);
  addSection('Placa Madre', inventory.placa);
  addSection('BIOS', inventory.bios);
  addSection('Memoria RAM (Resumen)', inventory.ram.resumen);

  if (inventory.disco.fisicos?.length) {
    lines.push('## Discos Físicos');
    lines.push('| Modelo | Tipo | Interfaz | Capacidad | Serie |');
    lines.push('| --- | --- | --- | --- | --- |');
    for (const d of inventory.disco.fisicos) {
      lines.push(`| ${d.Modelo} | ${d.Tipo} | ${d.Interfaz} | ${d.Capacidad} | ${d.Numero_serie} |`);
    }
    lines.push('');
  }

  const installedRuntimes = (inventory.runtimes || []).filter((r) => r.instalado);
  if (installedRuntimes.length) {
    lines.push('## Entornos de Desarrollo Detectados');
    lines.push('| Herramienta | Versión |');
    lines.push('| --- | --- |');
    for (const r of installedRuntimes) {
      lines.push(`| ${r.nombre} | ${r.version} |`);
    }
    lines.push('');
  }

  if (appsData?.apps?.length) {
    lines.push(`## Programas Instalados (${appsData.total})`);
    lines.push('| Nombre | Versión | Fabricante | Tamaño |');
    lines.push('| --- | --- | --- | --- |');
    for (const a of appsData.apps) {
      lines.push(`| ${a.name} | ${a.version} | ${a.publisher} | ${a.sizeMB ? `${a.sizeMB} MB` : 'N/D'} |`);
    }
    lines.push('');
  }

  return lines.join('\n');
}

function toPrintableHtml(inventory, appsData) {
  const renderKvTable = (title, obj) => `
    <section class="sec">
      <h2>${escapeHtml(title)}</h2>
      <table>
        <tbody>
          ${Object.entries(obj || {})
            .map(
              ([k, v]) => `
            <tr>
              <th>${escapeHtml(k.replace(/_/g, ' '))}</th>
              <td>${escapeHtml(v)}</td>
            </tr>`
            )
            .join('')}
        </tbody>
      </table>
    </section>
  `;

  const disksRows = (inventory.disco.fisicos || [])
    .map(
      (d) => `
      <tr>
        <td>${escapeHtml(d.Modelo)}</td>
        <td>${escapeHtml(d.Tipo)}</td>
        <td>${escapeHtml(d.Interfaz)}</td>
        <td>${escapeHtml(d.Capacidad)}</td>
        <td>${escapeHtml(d.Numero_serie)}</td>
      </tr>`
    )
    .join('');

  const appsRows = (appsData?.apps || [])
    .map(
      (a) => `
      <tr>
        <td>${escapeHtml(a.name)}</td>
        <td>${escapeHtml(a.version)}</td>
        <td>${escapeHtml(a.publisher)}</td>
        <td>${escapeHtml(a.sizeMB ? `${a.sizeMB} MB` : 'N/D')}</td>
      </tr>`
    )
    .join('');

  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <title>Reporte Técnico SysLoom — ${escapeHtml(inventory.sistema.Host_name)}</title>
  <style>
    * { box-sizing: border-box; font-family: 'Segoe UI', system-ui, sans-serif; }
    body { margin: 0; padding: 32px; color: #0f172a; background: #f8fafc; }
    .sheet { max-width: 920px; margin: 0 auto; background: #fff; padding: 36px 40px; border-radius: 14px; border: 1px solid #e2e8f0; }
    .hdr { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #3b82f6; padding-bottom: 16px; margin-bottom: 24px; }
    .hdr h1 { margin: 0; font-size: 22px; color: #1e3a8a; }
    .hdr p { margin: 4px 0 0; color: #64748b; font-size: 13px; }
    .print-btn { background: #3b82f6; color: #fff; border: none; padding: 10px 18px; border-radius: 8px; font-weight: 600; cursor: pointer; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; }
    .sec { margin-bottom: 20px; break-inside: avoid; }
    h2 { font-size: 14px; text-transform: uppercase; letter-spacing: 0.05em; color: #2563eb; margin: 0 0 8px; }
    table { width: 100%; border-collapse: collapse; font-size: 12.5px; }
    th, td { text-align: left; padding: 6px 10px; border-bottom: 1px solid #e2e8f0; }
    th { color: #475569; font-weight: 600; width: 42%; background: #f8fafc; }
    thead th { width: auto; }
    @media print {
      body { padding: 0; background: #fff; }
      .sheet { border: none; padding: 0; max-width: none; }
      .no-print { display: none !important; }
    }
  </style>
</head>
<body>
  <div class="sheet">
    <div class="hdr">
      <div>
        <h1>Reporte Técnico de Equipo — SysLoom</h1>
        <p>Equipo: <strong>${escapeHtml(inventory.sistema.Host_name)}</strong> · Generado: ${escapeHtml(new Date(inventory.generadoEn).toLocaleString('es-ES'))}</p>
      </div>
      <button class="print-btn no-print" onclick="window.print()">Guardar como PDF / Imprimir</button>
    </div>

    <div class="grid">
      ${renderKvTable('Sistema Operativo', inventory.sistema)}
      ${renderKvTable('Procesador (CPU)', inventory.procesador)}
      ${renderKvTable('Placa Madre', inventory.placa)}
      ${renderKvTable('Memoria RAM', inventory.ram.resumen)}
    </div>

    ${renderKvTable('BIOS / UEFI', inventory.bios)}

    <section class="sec">
      <h2>Discos Físicos</h2>
      <table>
        <thead><tr><th>Modelo</th><th>Tipo</th><th>Interfaz</th><th>Capacidad</th><th>Número de Serie</th></tr></thead>
        <tbody>${disksRows}</tbody>
      </table>
    </section>

    <section class="sec">
      <h2>Programas Instalados (${appsData?.total ?? 0})</h2>
      <table>
        <thead><tr><th>Aplicación</th><th>Versión</th><th>Fabricante</th><th>Tamaño</th></tr></thead>
        <tbody>${appsRows}</tbody>
      </table>
    </section>
  </div>
</body>
</html>`;
}

async function generateReport(format = 'json') {
  const [inventory, appsData] = await Promise.all([
    getFullInventory(false),
    getInstalledApps(false).catch(() => ({ total: 0, apps: [] })),
  ]);

  const fmt = String(format || 'json').toLowerCase();
  const dateStamp = new Date().toISOString().slice(0, 10);

  if (fmt === 'html' || fmt === 'pdf') {
    return {
      contentType: 'text/html; charset=utf-8',
      filename: `sysloom-report-${dateStamp}.html`,
      inline: true,
      body: toPrintableHtml(inventory, appsData),
    };
  }

  if (fmt === 'csv') {
    return {
      contentType: 'text/csv; charset=utf-8',
      filename: `sysloom-report-${dateStamp}.csv`,
      body: toCsv(inventory, appsData),
    };
  }

  if (fmt === 'md' || fmt === 'markdown') {
    return {
      contentType: 'text/markdown; charset=utf-8',
      filename: `sysloom-report-${dateStamp}.md`,
      body: toMarkdown(inventory, appsData),
    };
  }

  return {
    contentType: 'application/json; charset=utf-8',
    filename: `sysloom-report-${dateStamp}.json`,
    body: JSON.stringify({ ...inventory, programasInstalados: appsData }, null, 2),
  };
}

function isUsefulValue(val) {
  if (val === null || val === undefined) return false;
  const s = String(val).trim();
  if (!s) return false;
  const lower = s.toLowerCase();
  return (
    lower !== 'n/d' &&
    lower !== 'no disponible' &&
    lower !== 'unknown' &&
    lower !== 'to be filled by o.e.m.' &&
    lower !== 'default string'
  );
}

function joinUniqueParts(parts, sep = ' ') {
  const result = [];
  for (const part of parts) {
    if (!isUsefulValue(part)) continue;
    const trimmed = String(part).trim();
    const alreadyCovered = result.some((existing) =>
      existing.toLowerCase().includes(trimmed.toLowerCase())
    );
    if (!alreadyCovered) {
      result.push(trimmed);
    }
  }
  return result.join(sep);
}

/**
 * Genera una tarjeta compacta de especificaciones en Markdown pensada para compartir
 * en GitHub Issues, Reddit, Discord o soporte técnico (sin datos privados como series o IPs).
 */
async function generateSpecCardMarkdown() {
  const [sistemaRes, cpuRes, ramRes, gpuRes, discoRes, placaRes, biosRes] =
    await Promise.allSettled([
      getSistema(false),
      getProcesador(false),
      getRam(false),
      getGraficos(false),
      getDisco(false),
      getPlaca(false),
      getBios(false),
    ]);

  const sistema = sistemaRes.status === 'fulfilled' ? sistemaRes.value : null;
  const cpu = cpuRes.status === 'fulfilled' ? cpuRes.value : null;
  const ram = ramRes.status === 'fulfilled' ? ramRes.value : null;
  const gpu = gpuRes.status === 'fulfilled' ? gpuRes.value : null;
  const disco = discoRes.status === 'fulfilled' ? discoRes.value : null;
  const placa = placaRes.status === 'fulfilled' ? placaRes.value : null;
  const bios = biosRes.status === 'fulfilled' ? biosRes.value : null;

  const lines = ['### System Specifications', ''];

  // OS
  const osMain = joinUniqueParts([
    sistema?.Distribucion || sistema?.Sistema_Operativo,
    sistema?.Version,
  ]);
  const osMeta = [
    isUsefulValue(sistema?.Arquitectura) ? sistema.Arquitectura : null,
    isUsefulValue(sistema?.Build) ? `Build ${sistema.Build}` : null,
  ].filter(Boolean);
  const osLine = osMain
    ? `${osMain}${osMeta.length ? ` (${osMeta.join(', ')})` : ''}`
    : 'N/D';
  lines.push(`- **OS:** ${osLine}`);

  // CPU
  const cpuName = joinUniqueParts([cpu?.Fabricante, cpu?.Marca]);
  const cpuDetails = [];
  if (cpu?.Nucleos_Fisicos || cpu?.Nucleos) {
    const cores = cpu.Nucleos_Fisicos && cpu.Nucleos
      ? `${cpu.Nucleos_Fisicos}C / ${cpu.Nucleos}T`
      : `${cpu.Nucleos || cpu.Nucleos_Fisicos}T`;
    cpuDetails.push(cores);
  }
  if (isUsefulValue(cpu?.Velocidad)) {
    cpuDetails.push(`@ ${cpu.Velocidad}`);
  }
  const cpuLine = cpuName
    ? `${cpuName}${cpuDetails.length ? ` (${cpuDetails.join(' ')})` : ''}`
    : 'N/D';
  lines.push(`- **CPU:** ${cpuLine}`);

  // GPU
  const controllers = Array.isArray(gpu?.controladores) ? gpu.controladores : [];
  const gpuEntries = controllers
    .map((c) => {
      const name = joinUniqueParts([c.Marca, c.Modelo]);
      if (!name) return null;
      return isUsefulValue(c.VRAM) ? `${name} (${c.VRAM})` : name;
    })
    .filter(Boolean);
  lines.push(`- **GPU:** ${gpuEntries.length ? gpuEntries.join(' + ') : 'N/D'}`);

  // RAM
  const ramTotal = isUsefulValue(ram?.resumen?.Memoria_Total) ? ram.resumen.Memoria_Total : null;
  const ramModules = Array.isArray(ram?.modulos) ? ram.modulos : [];
  const ramExtra = [];
  if (ramModules.length > 0) {
    const firstType = ramModules.find((m) => isUsefulValue(m.Tipo))?.Tipo;
    const firstSpeed = ramModules.find((m) => isUsefulValue(m.Velocidad))?.Velocidad;
    const modDesc = [
      `${ramModules.length}×`,
      isUsefulValue(ramModules[0]?.Capacidad) ? ramModules[0].Capacidad : null,
      firstType || null,
      firstSpeed ? `@ ${firstSpeed}` : null,
    ]
      .filter(Boolean)
      .join(' ');
    if (modDesc) ramExtra.push(modDesc);
  }
  const ramLine = ramTotal
    ? `${ramTotal}${ramExtra.length ? ` (${ramExtra.join(', ')})` : ''}`
    : 'N/D';
  lines.push(`- **RAM:** ${ramLine}`);

  // Storage
  const physicalDisks = Array.isArray(disco?.fisicos) ? disco.fisicos : [];
  const diskEntries = physicalDisks
    .map((d) => {
      const model = joinUniqueParts([d.Modelo]) || joinUniqueParts([d.Marca, d.Tipo]);
      const meta = [
        isUsefulValue(d.Capacidad) ? d.Capacidad : null,
        isUsefulValue(d.Interfaz) ? d.Interfaz : isUsefulValue(d.Tipo) ? d.Tipo : null,
      ].filter(Boolean);
      if (!model && !meta.length) return null;
      return model
        ? `${model}${meta.length ? ` (${meta.join(' ')})` : ''}`
        : meta.join(' ');
    })
    .filter(Boolean);
  lines.push(`- **Storage:** ${diskEntries.length ? diskEntries.join(' · ') : 'N/D'}`);

  // Motherboard
  const boardName =
    joinUniqueParts([placa?.Marca, placa?.Modelo]) ||
    joinUniqueParts([placa?.Fabricante_Equipo, placa?.Modelo_Equipo]);
  lines.push(`- **Motherboard:** ${boardName || 'N/D'}`);

  // BIOS
  const biosName = joinUniqueParts([bios?.Marca, bios?.Version]);
  const biosDate = isUsefulValue(bios?.Fecha_Lanzamiento) ? ` (${bios.Fecha_Lanzamiento})` : '';
  lines.push(`- **BIOS:** ${biosName ? `${biosName}${biosDate}` : 'N/D'}`);

  lines.push('');
  lines.push(`*Generated with [SysLoom](https://github.com/Alfart18/SysLoom) v${pkg.version}*`);

  return lines.join('\n');
}

module.exports = { generateReport, generateSpecCardMarkdown };
