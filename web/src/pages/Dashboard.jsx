import React, { useEffect, useRef, useState } from 'react';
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
  Copy,
  Check,
  Stethoscope,
  Shield,
  ArrowRight,
} from 'lucide-react';
import LiveChart from '../components/LiveChart';
import DonutGauge from '../components/DonutGauge';
import { useLanguage } from '../i18n/LanguageContext';

const QUICK_MODULE_DEFS = [
  { to: '/salud', key: 'health', icon: HeartPulse },
  { to: '/procesos', key: 'processes', icon: Activity },
  { to: '/controladores', key: 'drivers', icon: Wrench },
  { to: '/limpiador', key: 'cleaner', icon: Sparkles },
  { to: '/inicio', key: 'startup', icon: Rocket },
  { to: '/programas', key: 'programs', icon: Package },
  { to: '/cpu', key: 'cpu', icon: Cpu },
  { to: '/ram', key: 'ram', icon: MemoryStick },
  { to: '/disco', key: 'disk', icon: HardDrive },
  { to: '/graficos', key: 'graphics', icon: Monitor },
  { to: '/placa', key: 'board', icon: CircuitBoard },
  { to: '/sistema', key: 'os', icon: Laptop },
  { to: '/red', key: 'network', icon: Network },
  { to: '/wifi', key: 'wifi', icon: Wifi },
  { to: '/bios', key: 'bios', icon: ShieldCheck },
  { to: '/usb', key: 'usb', icon: Usb },
];

async function copyTextWithFallback(text) {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to legacy textarea copy
    }
  }
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.top = '-9999px';
  textarea.style.left = '-9999px';
  document.body.appendChild(textarea);
  textarea.focus();
  textarea.select();
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } finally {
    textarea.remove();
  }
  return ok;
}

export default function Dashboard({ live }) {
  const { latest, history } = live;
  const { lang, t } = useLanguage();
  const [exporting, setExporting] = useState(null);
  const [copyState, setCopyState] = useState('idle'); // 'idle' | 'copying' | 'copied'
  const [profile, setProfile] = useState(null);
  const copyTimerRef = useRef(null);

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
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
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
      if (!res.ok) throw new Error(t.dashboard.exportError);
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
      alert(err.message || t.dashboard.exportError);
    } finally {
      setExporting(null);
    }
  };

  const handleCopySpecCard = async () => {
    if (copyState === 'copying') return;
    setCopyState('copying');
    try {
      const res = await fetch('/api/spec-card');
      if (!res.ok) throw new Error(t.dashboard.copySpecError);
      const data = await res.json();
      const markdown = data?.markdown || '';
      if (!markdown) throw new Error(t.dashboard.copySpecError);

      const copied = await copyTextWithFallback(markdown);
      if (!copied) throw new Error(t.dashboard.copySpecError);

      setCopyState('copied');
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopyState('idle'), 2500);
    } catch (err) {
      setCopyState('idle');
      alert(err.message || t.dashboard.copySpecError);
    }
  };

  const todayFormatted = new Date().toLocaleDateString(lang === 'es' ? 'es-ES' : 'en-US', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const healthScore = profile?.health?.score;
  const healthPillTone =
    healthScore == null ? '' : healthScore >= 85 ? 'mint' : healthScore >= 65 ? 'amber' : 'coral';

  return (
    <div>
      <div className="page-head">
        <div>
          <h1 className="page-title">
            {profile?.sistema?.Host_name || t.dashboard.fallbackTitle}
          </h1>
          <p className="page-subtitle">
            {todayFormatted} · {t.dashboard.subtitleSuffix}
          </p>
        </div>

        <div className="page-actions">
          <button
            type="button"
            className={`btn btn-secondary ${copyState === 'copied' ? 'copied' : ''}`}
            disabled={copyState === 'copying'}
            onClick={handleCopySpecCard}
          >
            {copyState === 'copied' ? <Check size={14} /> : <Copy size={14} />}
            {copyState === 'copied'
              ? t.dashboard.copiedSpec
              : copyState === 'copying'
              ? t.dashboard.copyingSpec
              : t.dashboard.copySpec}
          </button>

          <div className="segmented" aria-label={t.dashboard.exportAria}>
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

      {/* Executive Quick-Launch Cockpit Strip */}
      <section className="exec-strip" aria-label={lang === 'es' ? 'Acciones rápidas' : 'Quick actions'}>
        <Link to="/doctor" className="exec-tile">
          <span className="exec-tile-icon">
            <Stethoscope size={16} strokeWidth={1.9} />
          </span>
          <span className="exec-tile-body">
            <span className="exec-tile-title">PC Doctor</span>
            <span className="exec-tile-sub">
              {lang === 'es' ? 'Auditoría 1-clic y optimización' : '1-click audit & optimization'}
            </span>
          </span>
          <ArrowRight size={14} className="exec-tile-arrow" />
        </Link>

        <Link to="/seguridad" className="exec-tile">
          <span className="exec-tile-icon">
            <Shield size={16} strokeWidth={1.9} />
          </span>
          <span className="exec-tile-body">
            <span className="exec-tile-title">
              {lang === 'es' ? 'Centro de Seguridad' : 'Security Center'}
            </span>
            <span className="exec-tile-sub">
              {lang === 'es' ? 'Defender, firmas y SHA-256' : 'Defender, signatures & SHA-256'}
            </span>
          </span>
          <ArrowRight size={14} className="exec-tile-arrow" />
        </Link>

        <Link to="/limpiador" className="exec-tile">
          <span className="exec-tile-icon">
            <Sparkles size={16} strokeWidth={1.9} />
          </span>
          <span className="exec-tile-body">
            <span className="exec-tile-title">
              {lang === 'es' ? 'Espacio y Archivos Grandes' : 'Storage & Large Files'}
            </span>
            <span className="exec-tile-sub">
              {lang === 'es' ? 'Limpieza segura y escáner' : 'Safe cleaner & disk analyzer'}
            </span>
          </span>
          <ArrowRight size={14} className="exec-tile-arrow" />
        </Link>

        <Link to="/procesos" className="exec-tile">
          <span className="exec-tile-icon">
            <Activity size={16} strokeWidth={1.9} />
          </span>
          <span className="exec-tile-body">
            <span className="exec-tile-title">
              {lang === 'es' ? 'Procesos y Puertos' : 'Processes & Ports'}
            </span>
            <span className="exec-tile-sub tabular">
              {latest?.processes?.all
                ? lang === 'es'
                  ? `${latest.processes.all} procesos en vivo`
                  : `${latest.processes.all} live processes`
                : lang === 'es'
                ? 'Control y puertos TCP/UDP'
                : 'Process & TCP/UDP control'}
            </span>
          </span>
          <ArrowRight size={14} className="exec-tile-arrow" />
        </Link>
      </section>

      {/* Real-time KPIs */}
      <section className="kpi-grid">
        <div className="card kpi-card">
          <div className="kpi-top">
            <div>
              <div className="kpi-label">{t.dashboard.kpiCpuLabel}</div>
              <div className="kpi-value tabular">
                {latest ? `${latest.cpu.total}%` : '—'}
              </div>
            </div>
            <div className="kpi-icon-pill">
              <Cpu size={18} strokeWidth={1.9} />
            </div>
          </div>
          <LiveChart data={history.cpu} maxValue={100} color="var(--chart-primary)" />
          <div className="kpi-meta tabular">
            {latest
              ? t.dashboard.kpiCpuMeta(latest.cpu.user, latest.cpu.system, latest.cpu.cores.length)
              : t.dashboard.kpiCpuConnecting}
          </div>
        </div>

        <div className="card kpi-card">
          <div className="kpi-top">
            <div>
              <div className="kpi-label">{t.dashboard.kpiRamLabel}</div>
              <div className="kpi-value tabular">
                {latest ? `${latest.memory.percent}%` : '—'}
              </div>
            </div>
            <div className="kpi-icon-pill">
              <MemoryStick size={18} strokeWidth={1.9} />
            </div>
          </div>
          <LiveChart data={history.memory} maxValue={100} color="var(--chart-secondary)" />
          <div className="kpi-meta tabular">
            {latest
              ? t.dashboard.kpiRamMeta(latest.memory.usedGB, latest.memory.totalGB)
              : t.dashboard.kpiRamConnecting}
          </div>
        </div>

        <div className="card kpi-card">
          <div className="kpi-top">
            <div>
              <div className="kpi-label">{t.dashboard.kpiNetLabel}</div>
              <div className="kpi-value tabular">
                {latest ? `${latest.network.rxKBps} KB/s` : '—'}
              </div>
            </div>
            <div className="kpi-icon-pill">
              <ArrowDownUp size={18} strokeWidth={1.9} />
            </div>
          </div>
          <LiveChart data={history.netRx} maxValue={100} color="var(--chart-tertiary)" />
          <div className="kpi-meta tabular">
            {latest
              ? t.dashboard.kpiNetMeta(latest.network.rxKBps, latest.network.txKBps)
              : t.dashboard.kpiNetConnecting}
          </div>
        </div>
      </section>

      {/* System Profile + Real-Time Status */}
      <section className="dashboard-split">
        <div className="card">
          <div className="card-head">
            <h2 className="card-title">{t.dashboard.profileTitle}</h2>
            <Link to="/sistema" className="card-link">
              {t.dashboard.profileDetails}
            </Link>
          </div>

          {!profile ? (
            <div className="skeleton-wrap">
              <div className="skeleton-status">
                <span className="spinner-ring" />
                <span>{t.dashboard.profileLoading}</span>
              </div>
              <div className="skeleton-box" style={{ height: 40 }} />
              <div className="skeleton-box" style={{ height: 40 }} />
              <div className="skeleton-box" style={{ height: 40 }} />
            </div>
          ) : (
            <div className="kv-list">
              <div className="kv-row">
                <span className="kv-key">{t.dashboard.profileOs}</span>
                <span className="kv-val">
                  {profile.sistema?.Distribucion || t.common.notAvailable}
                </span>
              </div>
              <div className="kv-row">
                <span className="kv-key">{t.dashboard.profileCpu}</span>
                <span className="kv-val">{profile.cpu?.Marca || t.common.notAvailable}</span>
              </div>
              <div className="kv-row">
                <span className="kv-key">{t.dashboard.profileCores}</span>
                <span className="kv-val tabular">
                  {t.dashboard.profileCoresVal(
                    profile.cpu?.Nucleos_Fisicos ?? '—',
                    profile.cpu?.Nucleos ?? '—'
                  )}
                </span>
              </div>
              <div className="kv-row">
                <span className="kv-key">{t.dashboard.profileBoard}</span>
                <span className="kv-val">
                  {profile.placa
                    ? `${profile.placa.Marca} ${profile.placa.Modelo}`
                    : t.common.notAvailable}
                </span>
              </div>
              <div className="kv-row">
                <span className="kv-key">{t.dashboard.profileHealth}</span>
                <span className="kv-val">
                  <Link to="/salud" className={`pill ${healthPillTone} tabular`}>
                    {profile.health
                      ? `${profile.health.score}/100 · ${
                          lang === 'en'
                            ? {
                                Excelente: 'Excellent',
                                Bueno: 'Good',
                                Aceptable: 'Fair',
                                Atención: 'Attention',
                                Crítico: 'Critical',
                              }[profile.health.grade] || profile.health.grade
                            : profile.health.grade
                        }`
                      : t.dashboard.profileHealthCalc}
                  </Link>
                </span>
              </div>
              <div className="kv-row">
                <span className="kv-key">{t.dashboard.profileUptime}</span>
                <span className="kv-val tabular">
                  {profile.sistema?.Uptime_Horas ?? '—'} {t.dashboard.profileHours}
                </span>
              </div>
            </div>
          )}
        </div>

        <div className="card">
          <div className="card-head">
            <h2 className="card-title">{t.dashboard.realtimeTitle}</h2>
            <Link to="/procesos" className="card-link">
              {t.dashboard.realtimeMonitor}
            </Link>
          </div>

          <div className="gauge-stats-row">
            <div>
              <div className="gauge-stat-label">{t.dashboard.statProcesses}</div>
              <div className="gauge-stat-val tabular">
                {latest ? latest.processes.total : '—'}
              </div>
            </div>
            <div>
              <div className="gauge-stat-label">{t.dashboard.statCpuThreads}</div>
              <div className="gauge-stat-val tabular">
                {latest ? latest.cpu.cores.length : '—'}
              </div>
            </div>
            <div>
              <div className="gauge-stat-label">{t.dashboard.statFreeRam}</div>
              <div className="gauge-stat-val tabular">
                {latest ? `${latest.memory.freeGB} GB` : '—'}
              </div>
            </div>
          </div>

          <DonutGauge
            percent={latest?.memory?.percent ?? 0}
            label={t.dashboard.donutRamLabel}
            centerValue={latest ? `${latest.memory.percent}%` : '—'}
            subText={
              latest
                ? t.dashboard.donutRamSub(latest.memory.usedGB, latest.memory.totalGB)
                : t.dashboard.donutSyncing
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

      {/* Monochromatic Quick Modules Directory */}
      <section className="card">
        <div className="card-head">
          <h2 className="card-title">{t.dashboard.modulesTitle}</h2>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            {t.dashboard.modulesCount(QUICK_MODULE_DEFS.length)}
          </span>
        </div>

        <div className="module-grid">
          {QUICK_MODULE_DEFS.map(({ to, key, icon: Icon }) => {
            const copy = t.dashboard.modules[key];
            return (
              <Link key={to} to={to} className="module-card">
                <div className="module-icon">
                  <Icon size={18} strokeWidth={1.9} />
                </div>
                <div>
                  <div className="module-name">{copy.name}</div>
                  <div className="module-desc">{copy.desc}</div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
