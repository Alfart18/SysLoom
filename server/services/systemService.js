const si = require('systeminformation');
const os = require('os');
const cache = require('./cache');

const TTL_STATIC = 5 * 60 * 1000; // 5 min para hardware estático (BIOS, CPU, Placa, Discos)
const TTL_MEDIUM = 30 * 1000;     // 30 s para USB, Red, Wi-Fi, Runtimes

function bytesToGB(bytes) {
  if (!bytes || Number.isNaN(Number(bytes))) return 0;
  return Number((Number(bytes) / (1024 ** 3)).toFixed(2));
}

function formatStorageSize(bytes) {
  const num = Number(bytes);
  if (!num || Number.isNaN(num)) return 'N/D';
  const tb = num / (1000 ** 4);
  if (tb >= 1) return `${tb.toFixed(2)} TB`;
  const gb = num / (1000 ** 3);
  if (gb >= 1) return `${gb.toFixed(2)} GB`;
  const mb = num / (1000 ** 2);
  return `${mb.toFixed(0)} MB`;
}

function cleanValue(val, fallback = 'No disponible') {
  if (val === null || val === undefined) return fallback;
  const str = String(val).trim();
  if (!str || str === 'To be filled by O.E.M.' || str === 'Default string') {
    return str || fallback;
  }
  return str;
}

async function getSistema(refresh = false) {
  return cache.getOrLoad(
    'sistema',
    TTL_STATIC,
    async () => {
      const [info, time] = await Promise.all([si.osInfo(), Promise.resolve(si.time())]);
      return {
        Sistema_Operativo: cleanValue(info.platform),
        Distribucion: cleanValue(info.distro),
        Version: cleanValue(info.release),
        Arquitectura: cleanValue(info.arch),
        Numero_serie: cleanValue(info.serial),
        Kernel: cleanValue(info.kernel),
        Host_name: cleanValue(info.hostname),
        Build: cleanValue(info.build),
        Uptime_Horas: Number((time.uptime / 3600).toFixed(2)),
        Zona_Horaria: cleanValue(time.timezoneName || time.timezone),
      };
    },
    refresh
  );
}

async function getProcesador(refresh = false) {
  return cache.getOrLoad(
    'procesador',
    TTL_STATIC,
    async () => {
      const cpu = await si.cpu();
      return {
        Fabricante: cleanValue(cpu.manufacturer),
        Marca: cleanValue(cpu.brand),
        Modelo: cleanValue(cpu.model),
        Familia: cleanValue(cpu.family),
        Velocidad: cpu.speed ? `${cpu.speed} GHz` : 'N/D',
        Velocidad_Max: cpu.speedMax ? `${cpu.speedMax} GHz` : 'N/D',
        Velocidad_Min: cpu.speedMin ? `${cpu.speedMin} GHz` : 'N/D',
        Nucleos: cpu.cores ?? 0,
        Nucleos_Fisicos: cpu.physicalCores ?? 0,
        Socket: cleanValue(cpu.socket),
        Virtualizacion: cpu.virtualization ? 'Soportada' : 'No detectada',
      };
    },
    refresh
  );
}

async function getPlaca(refresh = false) {
  return cache.getOrLoad(
    'placa',
    TTL_STATIC,
    async () => {
      const [board, system] = await Promise.all([si.baseboard(), si.system()]);
      return {
        Marca: cleanValue(board.manufacturer),
        Modelo: cleanValue(board.model),
        Version: cleanValue(board.version),
        Numero_serie: cleanValue(board.serial),
        Memoria_Max: board.memMax ? formatStorageSize(board.memMax) : 'N/D',
        Ranuras_Memoria: board.memSlots ?? 'N/D',
        Fabricante_Equipo: cleanValue(system.manufacturer),
        Modelo_Equipo: cleanValue(system.model),
      };
    },
    refresh
  );
}

async function getBios(refresh = false) {
  return cache.getOrLoad(
    'bios',
    TTL_STATIC,
    async () => {
      const bios = await si.bios();
      return {
        Marca: cleanValue(bios.vendor),
        Version: cleanValue(bios.version),
        Numero_serie: cleanValue(bios.serial),
        Lenguaje: cleanValue(bios.language),
        Revision: cleanValue(bios.revision),
        Fecha_Lanzamiento: cleanValue(bios.releaseDate),
      };
    },
    refresh
  );
}

async function getRam(refresh = false) {
  const [mem, layout] = await Promise.all([
    si.mem(),
    cache.getOrLoad('memLayout', TTL_STATIC, () => si.memLayout(), refresh),
  ]);

  const totalGB = bytesToGB(mem.total);
  const usedGB = bytesToGB(mem.active || mem.used);
  const freeGB = bytesToGB(mem.available || mem.free);
  const porcentajeUso = mem.total ? Number(((usedGB / totalGB) * 100).toFixed(1)) : 0;

  return {
    resumen: {
      Memoria_Total: `${totalGB} GB`,
      Memoria_En_Uso: `${usedGB} GB`,
      Memoria_Disponible: `${freeGB} GB`,
      Porcentaje_Uso: porcentajeUso,
      Swap_Total: `${bytesToGB(mem.swaptotal)} GB`,
      Swap_Usada: `${bytesToGB(mem.swapused)} GB`,
    },
    modulos: (layout || []).map((m, idx) => ({
      Ranura: cleanValue(m.bank || `Módulo ${idx + 1}`),
      Marca: cleanValue(m.manufacturer),
      Tipo: cleanValue(m.type),
      Capacidad: `${bytesToGB(m.size)} GB`,
      Velocidad: m.clockSpeed ? `${m.clockSpeed} MHz` : 'N/D',
      Numero_Serie: cleanValue(m.serialNum),
      Formato: cleanValue(m.formFactor),
    })),
  };
}

async function getDisco(refresh = false) {
  return cache.getOrLoad(
    'disco',
    TTL_STATIC,
    async () => {
      const [disks, fsList] = await Promise.all([si.diskLayout(), si.fsSize()]);
      return {
        fisicos: (disks || []).map((d, idx) => ({
          Unidad: `Disco #${idx + 1}`,
          Marca: cleanValue(d.vendor),
          Modelo: cleanValue(d.name),
          Tipo: cleanValue(d.type),
          Interfaz: cleanValue(d.interfaceType),
          Capacidad: formatStorageSize(d.size),
          Numero_serie: cleanValue(d.serialNum),
          Dispositivo: cleanValue(d.device),
          Estado_SMART: cleanValue(d.smartStatus),
        })),
        particiones: (fsList || []).map((fs) => ({
          Montaje: cleanValue(fs.mount),
          Sistema_Archivos: cleanValue(fs.type),
          Total: `${bytesToGB(fs.size)} GB`,
          Usado: `${bytesToGB(fs.used)} GB`,
          Disponible: `${bytesToGB(fs.available)} GB`,
          Porcentaje_Uso: Number((fs.use || 0).toFixed(1)),
        })),
      };
    },
    refresh
  );
}

async function getGraficos(refresh = false) {
  return cache.getOrLoad(
    'graficos',
    TTL_STATIC,
    async () => {
      const gfx = await si.graphics();
      return {
        controladores: (gfx.controllers || []).map((c, idx) => ({
          Controlador: `GPU #${idx + 1}`,
          Marca: cleanValue(c.vendor),
          Modelo: cleanValue(c.model),
          Bus: cleanValue(c.bus),
          Direccion_Bus: cleanValue(c.busAddress),
          VRAM: c.vram ? `${c.vram} MB` : 'N/D',
          Driver: cleanValue(c.driverVersion),
        })),
        monitores: (gfx.displays || []).map((d, idx) => ({
          Monitor: `Pantalla #${idx + 1}`,
          Marca: cleanValue(d.vendor),
          Modelo: cleanValue(d.model),
          Nombre_Dispositivo: cleanValue(d.deviceName),
          Conexion: cleanValue(d.connection),
          Resolucion:
            d.resolutionX && d.resolutionY
              ? `${d.resolutionX} × ${d.resolutionY}`
              : 'N/D',
          Resolucion_Actual:
            d.currentResX && d.currentResY
              ? `${d.currentResX} × ${d.currentResY}`
              : 'N/D',
          Profundidad_Pixeles: d.pixelDepth ? `${d.pixelDepth} bits` : 'N/D',
          Principal: d.main ? 'Sí' : 'No',
        })),
      };
    },
    refresh
  );
}

async function getRed(refresh = false) {
  return cache.getOrLoad(
    'red',
    TTL_MEDIUM,
    async () => {
      const ifaces = await si.networkInterfaces();
      const list = Array.isArray(ifaces) ? ifaces : [ifaces];
      return list.map((n) => ({
        Interfaz: cleanValue(n.iface),
        Nombre: cleanValue(n.ifaceName),
        Tipo: cleanValue(n.type),
        Estado: cleanValue(n.operstate),
        Direccion_IPv4: cleanValue(n.ip4),
        Mascara_IPv4: cleanValue(n.ip4subnet),
        Direccion_MAC: cleanValue(n.mac),
        Direccion_IPv6: cleanValue(n.ip6),
        Velocidad: n.speed ? `${n.speed} Mbps` : 'N/D',
        Interna: n.internal ? 'Sí (Loopback)' : 'No',
      }));
    },
    refresh
  );
}

async function getWifi(refresh = false) {
  return cache.getOrLoad(
    'wifi',
    TTL_MEDIUM,
    async () => {
      const [networks, connections] = await Promise.all([
        si.wifiNetworks().catch(() => []),
        si.wifiConnections().catch(() => []),
      ]);
      return {
        conectadas: (connections || []).map((c) => ({
          Nombre: cleanValue(c.ssid),
          BSSID: cleanValue(c.bssid),
          Canal: c.channel ?? 'N/D',
          Frecuencia: c.frequency ? `${c.frequency} MHz` : 'N/D',
          Nivel_Senal: c.signalLevel !== undefined ? `${c.signalLevel} dBm` : 'N/D',
          Calidad: c.quality !== undefined ? `${c.quality}%` : 'N/D',
          Seguridad: cleanValue(c.security),
        })),
        disponibles: (networks || []).map((w) => ({
          Nombre: cleanValue(w.ssid, '(Red oculta)'),
          BSSID: cleanValue(w.bssid),
          Modo: cleanValue(w.mode),
          Canal: w.channel ?? 'N/D',
          Frecuencia: w.frequency ? `${w.frequency} MHz` : 'N/D',
          Nivel_Senal: w.signalLevel !== undefined ? `${w.signalLevel} dBm` : 'N/D',
          Calidad: w.quality !== undefined ? `${w.quality}%` : 'N/D',
          Seguridad: Array.isArray(w.security) ? w.security.join(', ') || 'Abierta' : cleanValue(w.security),
        })),
      };
    },
    refresh
  );
}

async function getUsb(refresh = false) {
  return cache.getOrLoad(
    'usb',
    TTL_MEDIUM,
    async () => {
      const devices = await si.usb();
      return (devices || []).map((u, idx) => ({
        Entrada: `Dispositivo #${idx + 1}`,
        Nombre: cleanValue(u.name),
        Tipo: cleanValue(u.type),
        Marca: cleanValue(u.vendor),
        ID: cleanValue(u.id),
        Removible: u.removable ? 'Sí' : 'No',
      }));
    },
    refresh
  );
}

async function getDevRuntimes(refresh = false) {
  return cache.getOrLoad(
    'devRuntimes',
    TTL_MEDIUM,
    async () => {
      const v = await si.versions();
      const entries = [
        ['Kernel', v.kernel],
        ['OpenSSL', v.systemOpenssl || v.openssl],
        ['Node.js', v.node],
        ['npm', v.npm],
        ['Yarn', v.yarn],
        ['Git', v.git],
        ['Python 3', v.python3 || v.python],
        ['Java', v.java],
        ['Docker', v.docker],
        ['VirtualBox', v.virtualbox],
        ['PHP', v.php],
        ['PostgreSQL', v.postgresql],
        ['MySQL', v.mysql],
        ['MongoDB', v.mongodb],
        ['Nginx', v.nginx],
        ['.NET', v.dotnet],
      ];
      return entries.map(([nombre, version]) => ({
        nombre,
        version: version ? String(version).trim() : null,
        instalado: Boolean(version && String(version).trim()),
      }));
    },
    refresh
  );
}

async function getProcesos() {
  const [load, procs] = await Promise.all([si.currentLoad(), si.processes()]);
  const topList = (procs.list || [])
    .slice()
    .sort((a, b) => (b.cpu || 0) - (a.cpu || 0) || (b.mem || 0) - (a.mem || 0))
    .slice(0, 40)
    .map((p) => ({
      pid: p.pid,
      nombre: p.name,
      cpu: Number((p.cpu || 0).toFixed(1)),
      mem: Number((p.mem || 0).toFixed(2)),
      memMB: p.memRss ? Number((p.memRss / 1024).toFixed(1)) : 0,
      estado: p.state || 'unknown',
      usuario: p.user || '',
    }));

  return {
    cpu: {
      Carga_Actual: Number((load.currentLoad || 0).toFixed(1)),
      Carga_Usuario: Number((load.currentLoadUser || 0).toFixed(1)),
      Carga_Sistema: Number((load.currentLoadSystem || 0).toFixed(1)),
      Carga_Inactiva: Number((load.currentLoadIdle || 0).toFixed(1)),
      Nucleos: (load.cpus || []).map((c, i) => ({
        nucleo: i + 1,
        carga: Number((c.load || 0).toFixed(1)),
      })),
    },
    resumenProcesos: {
      Total: procs.all ?? 0,
      Corriendo: procs.running ?? 0,
      Durmiendo: procs.sleeping ?? 0,
      Bloqueados: procs.blocked ?? 0,
      Desconocido: procs.unknown ?? 0,
    },
    lista: topList,
  };
}

/**
 * Snapshot rápido para streaming SSE en tiempo real (cada ~1.5s).
 */
async function getLiveSnapshot() {
  const [load, mem, netStats, procs] = await Promise.all([
    si.currentLoad(),
    si.mem(),
    si.networkStats().catch(() => []),
    si.processes().catch(() => ({ all: 0, running: 0, sleeping: 0, blocked: 0, list: [] })),
  ]);

  const totalGB = bytesToGB(mem.total);
  const usedGB = bytesToGB(mem.active || mem.used);
  const freeGB = bytesToGB(mem.available || mem.free);
  const memPercent = mem.total ? Number(((usedGB / totalGB) * 100).toFixed(1)) : 0;

  const rxSecBytes = (netStats || []).reduce((acc, n) => acc + (n.rx_sec > 0 ? n.rx_sec : 0), 0);
  const txSecBytes = (netStats || []).reduce((acc, n) => acc + (n.tx_sec > 0 ? n.tx_sec : 0), 0);

  const topProcesses = (procs.list || [])
    .slice()
    .sort((a, b) => (b.cpu || 0) - (a.cpu || 0) || (b.mem || 0) - (a.mem || 0))
    .slice(0, 15)
    .map((p) => ({
      pid: p.pid,
      nombre: p.name,
      cpu: Number((p.cpu || 0).toFixed(1)),
      mem: Number((p.mem || 0).toFixed(2)),
      memMB: p.memRss ? Number((p.memRss / 1024).toFixed(1)) : 0,
      estado: p.state || 'running',
    }));

  return {
    timestamp: Date.now(),
    uptimeSeconds: Math.floor(os.uptime()),
    cpu: {
      total: Number((load.currentLoad || 0).toFixed(1)),
      user: Number((load.currentLoadUser || 0).toFixed(1)),
      system: Number((load.currentLoadSystem || 0).toFixed(1)),
      cores: (load.cpus || []).map((c) => Number((c.load || 0).toFixed(1))),
    },
    memory: {
      totalGB,
      usedGB,
      freeGB,
      percent: memPercent,
    },
    network: {
      rxKBps: Number((rxSecBytes / 1024).toFixed(1)),
      txKBps: Number((txSecBytes / 1024).toFixed(1)),
    },
    processes: {
      total: procs.all ?? 0,
      running: procs.running ?? 0,
      sleeping: procs.sleeping ?? 0,
      blocked: procs.blocked ?? 0,
      top: topProcesses,
    },
  };
}

/**
 * Recopila un inventario completo en paralelo (para exportación de reportes).
 */
async function getFullInventory(refresh = false) {
  const [sistema, procesador, placa, bios, ram, disco, graficos, red, wifi, usb, runtimes] =
    await Promise.all([
      getSistema(refresh),
      getProcesador(refresh),
      getPlaca(refresh),
      getBios(refresh),
      getRam(refresh),
      getDisco(refresh),
      getGraficos(refresh),
      getRed(refresh),
      getWifi(refresh),
      getUsb(refresh),
      getDevRuntimes(refresh),
    ]);

  return {
    generadoEn: new Date().toISOString(),
    herramienta: 'SysLoom v2.0.0',
    sistema,
    procesador,
    placa,
    bios,
    ram,
    disco,
    graficos,
    red,
    wifi,
    usb,
    runtimes,
  };
}

module.exports = {
  getSistema,
  getProcesador,
  getPlaca,
  getBios,
  getRam,
  getDisco,
  getGraficos,
  getRed,
  getWifi,
  getUsb,
  getDevRuntimes,
  getProcesos,
  getLiveSnapshot,
  getFullInventory,
};
