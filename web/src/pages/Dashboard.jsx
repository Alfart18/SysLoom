import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Cpu,
  CircuitBoard,
  MemoryStick,
  Monitor,
  Laptop,
  Activity,
  HardDrive,
  Usb,
  ShieldCheck,
  Network,
  Wifi,
  Package,
  ArrowDownUp,
  Download,
  FileText,
  HeartPulse,
  Wrench,
  Rocket,
  Sparkles,
} from 'lucide-react';
import LiveChart from '../components/LiveChart';
import DonutGauge from '../components/DonutGauge';

const QUICK_MODULES = [
  { to: '/salud', name: 'Salud y Snapshots', desc: 'Score, alertas y PDF', icon: HeartPulse, tone: 'mint' },
  { to: '/procesos', name: 'Procesos y Puertos', desc: 'Detener, reiniciar y puertos', icon: Activity, tone: 'blue' },
  { to: '/controladores', name: 'Drivers y Updates', desc: 'Controladores y Winget', icon: Wrench, tone: 'violet' },
  { to: '/limpiador', name: 'Limpiador Seguro', desc: 'Temporales y cachés', icon: Sparkles, tone: 'amber' },
  { to: '/inicio', name: 'Apps de Inicio', desc: 'Acelerar arranque', icon: Rocket, tone: 'coral' },
  { to: '/programas', name: 'Programas', desc: 'Apps y desinstalador', icon: Package, tone: 'coral' },
  { to: '/cpu', name: 'Procesador', desc: 'Núcleos y frecuencia', icon: Cpu, tone: 'blue' },
  { to: '/ram', name: 'Memoria RAM', desc: 'Uso y módulos físicos', icon: MemoryStick, tone: 'mint' },
  { to: '/disco', name: 'Almacenamiento', desc: 'SSD/HDD y particiones', icon: HardDrive, tone: 'violet' },
  { to: '/graficos', name: 'Gráficos', desc: 'GPU y monitores', icon: Monitor, tone: 'violet' },
  { to: '/placa', name: 'Placa Madre', desc: 'Baseboard y equipo', icon: CircuitBoard, tone: 'amber' },
  { to: '/sistema', name: 'Sistema', desc: 'SO, kernel y host', icon: Laptop, tone: 'mint' },
  { to: '/red', name: 'Red', desc: 'Adaptadores e IPs', icon: Network, tone: 'blue' },
  { to: '/wifi', name: 'Wi-Fi', desc: 'Redes y señal', icon: Wifi, tone: 'mint' },
  { to: '/bios', name: 'BIOS / UEFI', desc: 'Versión de firmware', icon: ShieldCheck, tone: 'amber' },
  { to: '/usb', name: 'USB', desc: 'Puertos y periféricos', icon: Usb, tone: 'coral' },
];

export default function Dashboard({ live }) {
  const { latest, history } = live;
  const [exporting, setExporting] = useState(null);
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch('/api/sistema').then((r) => (r.ok ? r.json() : null)),
      fetch('/api/procesador').then((r) => (r.ok ? r.json() : null)),
      fetch('/api/placa').then((r) => (r.ok ? r.json() : null)),
      fetch('/api/health-check').then((r) => (r.ok ? r.json() : null)),
    ])
      .then(([sistema, cpu, placa, health]) => {
        if (active) setProfile({ sistema, cpu, placa, health });
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const handleExport = async (format) => {
    if (format === 'pdf') {
      window.open('/api/report?format=pdf', '_blank', 'noopener,noreferrer');
      return;
    }
    setExporting(format);
    try {
      const res = await fetch(`/api/report?format=${format}`);
      if (!res.ok) throw new Error('Error generando reporte');
      const blob = await res.blob();
      const cd = res.headers.get('Content-Disposition') || '';
      const match = cd.match(/filename="([^"]+)"/);
      const filename = match ? match[1] : `sysloom-report.${format}`;

      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert(err.message || 'No se pudo descargar el reporte.');
    } finally {
      setExporting(null);
    }
  };

  const todayFormatted = new Date().toLocaleDateString('es-ES', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <div>
      <div className="page-head">
        <div>
          <h1 className="page-title">
            {profile?.sistema?.Host_name || 'Resumen del Equipo'}
          </h1>
          <p className="page-subtitle">
            {todayFormatted} · Diagnóstico, mantenimiento y telemetría local
          </p>
        </div>

        <div className="page-actions">
          <div className="segmented" aria-label="Exportar reporte">
            <button
              type="button"
              className="segmented-btn active"
              onClick={() => handleExport('pdf')}
            >
              <FileText size={14} />
              PDF
            </button>
            <button
              type="button"
              className="segmented-btn"
              disabled={Boolean(exporting)}
              onClick={() => handleExport('csv')}
            >
              <Download size={14} />
              {exporting === 'csv' ? '...' : 'CSV'}
            </button>
            <button
              type="button"
              className="segmented-btn"
              disabled={Boolean(exporting)}
              onClick={() => handleExport('json')}
            >
              {exporting === 'json' ? '...' : 'JSON'}
            </button>
            <button
              type="button"
              className="segmented-btn"
              disabled={Boolean(exporting)}
              onClick={() => handleExport('md')}
            >
              {exporting === 'md' ? '...' : 'MD'}
            </button>
          </div>
        </div>
      </div>

      {/* KPIs en tiempo real */}
      <section className="kpi-grid">
        <div className="card kpi-card">
          <div className="kpi-top">
            <div>
              <div className="kpi-label">Carga de CPU</div>
              <div className="kpi-value tabular">
                {latest ? `${latest.cpu.total}%` : '—'}
              </div>
            </div>
            <div className="kpi-icon-pill blue">
              <Cpu size={19} />
            </div>
          </div>
          <LiveChart data={history.cpu} maxValue={100} color="#3b82f6" />
          <div className="kpi-meta tabular">
            {latest
              ? `Usuario ${latest.cpu.user}% · Sistema ${latest.cpu.system}% · ${latest.cpu.cores.length} hilos`
              : 'Conectando sensor de CPU...'}
          </div>
        </div>

        <div className="card kpi-card">
          <div className="kpi-top">
            <div>
              <div className="kpi-label">Memoria RAM</div>
              <div className="kpi-value tabular">
                {latest ? `${latest.memory.percent}%` : '—'}
              </div>
            </div>
            <div className="kpi-icon-pill mint">
              <MemoryStick size={19} />
            </div>
          </div>
          <LiveChart data={history.memory} maxValue={100} color="#10b981" />
          <div className="kpi-meta tabular">
            {latest
              ? `${latest.memory.usedGB} GB usados de ${latest.memory.totalGB} GB`
              : 'Leyendo memoria disponible...'}
          </div>
        </div>

        <div className="card kpi-card">
          <div className="kpi-top">
            <div>
              <div className="kpi-label">Tráfico de Red</div>
              <div className="kpi-value tabular">
                {latest ? `${latest.network.rxKBps} KB/s` : '—'}
              </div>
            </div>
            <div className="kpi-icon-pill violet">
              <ArrowDownUp size={19} />
            </div>
          </div>
          <LiveChart data={history.netRx} maxValue={100} color="#8b5cf6" />
          <div className="kpi-meta tabular">
            {latest
              ? `Descarga ${latest.network.rxKBps} KB/s · Subida ${latest.network.txKBps} KB/s`
              : 'Esperando adaptadores de red...'}
          </div>
        </div>
      </section>

      {/* Perfil del equipo + Salud y Estado */}
      <section className="dashboard-split">
        <div className="card">
          <div className="card-head">
            <h2 className="card-title">Perfil del Equipo</h2>
            <Link to="/sistema" className="card-link">
              Ver detalles
            </Link>
          </div>

          {!profile ? (
            <div className="skeleton-wrap">
              <div className="skeleton-status">
                <span className="spinner-ring" />
                <span>Leyendo ficha del hardware...</span>
              </div>
              <div className="skeleton-box" style={{ height: 42 }} />
              <div className="skeleton-box" style={{ height: 42 }} />
              <div className="skeleton-box" style={{ height: 42 }} />
            </div>
          ) : (
            <div className="kv-list">
              <div className="kv-row">
                <span className="kv-key">Sistema Operativo</span>
                <span className="kv-val">{profile.sistema?.Distribucion || 'N/D'}</span>
              </div>
              <div className="kv-row">
                <span className="kv-key">Procesador</span>
                <span className="kv-val">{profile.cpu?.Marca || 'N/D'}</span>
              </div>
              <div className="kv-row">
                <span className="kv-key">Núcleos / Hilos</span>
                <span className="kv-val tabular">
                  {profile.cpu?.Nucleos_Fisicos ?? '—'} físicos · {profile.cpu?.Nucleos ?? '—'} lógicos
                </span>
              </div>
              <div className="kv-row">
                <span className="kv-key">Placa Madre</span>
                <span className="kv-val">
                  {profile.placa ? `${profile.placa.Marca} ${profile.placa.Modelo}` : 'N/D'}
                </span>
              </div>
              <div className="kv-row">
                <span className="kv-key">Salud del Equipo</span>
                <span className="kv-val">
                  <Link to="/salud" className="pill mint tabular">
                    {profile.health ? `${profile.health.score}/100 · ${profile.health.grade}` : 'Calculando...'}
                  </Link>
                </span>
              </div>
              <div className="kv-row">
                <span className="kv-key">Tiempo encendido</span>
                <span className="kv-val tabular">
                  {profile.sistema?.Uptime_Horas ?? '—'} horas
                </span>
              </div>
            </div>
          )}
        </div>

        <div className="card">
          <div className="card-head">
            <h2 className="card-title">Estado en Tiempo Real</h2>
            <Link to="/procesos" className="card-link">
              Monitor completo
            </Link>
          </div>

          <div className="gauge-stats-row">
            <div>
              <div className="gauge-stat-label">Procesos</div>
              <div className="gauge-stat-val tabular">
                {latest ? latest.processes.total : '—'}
              </div>
            </div>
            <div>
              <div className="gauge-stat-label">Hilos CPU</div>
              <div className="gauge-stat-val tabular">
                {latest ? latest.cpu.cores.length : '—'}
              </div>
            </div>
            <div>
              <div className="gauge-stat-label">RAM Libre</div>
              <div className="gauge-stat-val tabular">
                {latest ? `${latest.memory.freeGB} GB` : '—'}
              </div>
            </div>
          </div>

          <DonutGauge
            percent={latest?.memory?.percent ?? 0}
            label="RAM en uso"
            centerValue={latest ? `${latest.memory.percent}%` : '—'}
            subText={
              latest
                ? `${latest.memory.usedGB} GB de ${latest.memory.totalGB} GB totales`
                : 'Sincronizando telemetría...'
            }
            color={
              (latest?.memory?.percent ?? 0) > 85
                ? 'var(--coral)'
                : (latest?.memory?.percent ?? 0) > 70
                ? 'var(--amber)'
                : 'var(--primary)'
            }
          />
        </div>
      </section>

      {/* Accesos rápidos a todos los módulos */}
      <section className="card">
        <div className="card-head">
          <h2 className="card-title">Herramientas y Módulos</h2>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            {QUICK_MODULES.length} módulos disponibles
          </span>
        </div>

        <div className="module-grid">
          {QUICK_MODULES.map(({ to, name, desc, icon: Icon, tone }) => (
            <Link key={to} to={to} className="module-card">
              <div className={`module-icon tone-${tone}`}>
                <Icon size={19} />
              </div>
              <div>
                <div className="module-name">{name}</div>
                <div className="module-desc">{desc}</div>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
