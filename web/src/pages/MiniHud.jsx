import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Activity,
  ArrowDownUp,
  Check,
  Copy,
  Cpu,
  ExternalLink,
  Maximize2,
  MemoryStick,
  Moon,
  Pin,
  PinOff,
  Plug,
  Power,
  RefreshCw,
  Sun,
  X,
} from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import { useLanguage } from '../i18n/LanguageContext';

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

const HUD_TEXT = {
  es: {
    title: 'SysLoom HUD',
    live: 'En vivo',
    connecting: 'Conectando',
    pin: 'Fijar siempre visible',
    unpin: 'Desfijar ventana',
    openFull: 'Abrir Suite Completa',
    hide: 'Ocultar HUD',
    cpu: 'CPU',
    ram: 'RAM',
    net: 'Red',
    tabProcesses: 'Procesos',
    tabPorts: 'Puertos',
    emptyProcesses: 'Esperando telemetría de procesos...',
    emptyPorts: 'No hay puertos en escucha.',
    loadingPorts: 'Escaneando puertos...',
    portsError: 'No se pudieron leer los puertos.',
    refreshPorts: 'Actualizar puertos',
    free: 'Liberar',
    confirm: '¿Confirmar?',
    freeing: 'Cerrando...',
    protected: 'Protegido',
    killedOk: (port) => `Puerto :${port} liberado.`,
    killErr: 'No se pudo detener el proceso.',
    copySpec: 'Copiar Ficha MD',
    copyingSpec: 'Copiando...',
    copiedSpec: 'Copiado',
    copyErr: 'No se pudo copiar la ficha.',
  },
  en: {
    title: 'SysLoom HUD',
    live: 'Live',
    connecting: 'Connecting',
    pin: 'Pin always on top',
    unpin: 'Unpin window',
    openFull: 'Open Full Suite',
    hide: 'Hide HUD',
    cpu: 'CPU',
    ram: 'RAM',
    net: 'Net',
    tabProcesses: 'Processes',
    tabPorts: 'Ports',
    emptyProcesses: 'Waiting for process telemetry...',
    emptyPorts: 'No listening ports found.',
    loadingPorts: 'Scanning ports...',
    portsError: 'Could not read open ports.',
    refreshPorts: 'Refresh ports',
    free: 'Free',
    confirm: 'Confirm?',
    freeing: 'Stopping...',
    protected: 'Protected',
    killedOk: (port) => `Port :${port} freed.`,
    killErr: 'Could not stop the process.',
    copySpec: 'Copy Spec MD',
    copyingSpec: 'Copying...',
    copiedSpec: 'Copied',
    copyErr: 'Could not copy spec card.',
  },
};

export default function MiniHud({ live, theme, onToggleTheme }) {
  const { lang, toggleLang } = useLanguage();
  const copy = HUD_TEXT[lang] || HUD_TEXT.en;
  const navigate = useNavigate();

  const isElectron = Boolean(window.sysloomDesktop?.isDesktop);
  const canOpenFull = typeof window.sysloomDesktop?.openFull === 'function';
  const canHideHud = typeof window.sysloomDesktop?.hideHud === 'function';
  const canSetPinned = typeof window.sysloomDesktop?.setHudPinned === 'function';

  const [pinned, setPinned] = useState(true);
  const [activeTab, setActiveTab] = useState('processes');
  const [ports, setPorts] = useState([]);
  const [portsLoading, setPortsLoading] = useState(false);
  const [portsError, setPortsError] = useState(null);
  const [confirmPid, setConfirmPid] = useState(null);
  const [busyPid, setBusyPid] = useState(null);
  const [notice, setNotice] = useState(null);
  const [copyState, setCopyState] = useState('idle');

  const confirmTimerRef = useRef(null);
  const copyTimerRef = useRef(null);

  const loadPorts = useCallback(async () => {
    setPortsLoading(true);
    setPortsError(null);
    try {
      const res = await fetch('/api/puertos');
      if (!res.ok) throw new Error(copy.portsError);
      const data = await res.json();
      const listening = (data?.ports || []).filter((p) => p.state === 'LISTEN');
      setPorts(listening);
    } catch (err) {
      setPortsError(err.message || copy.portsError);
    } finally {
      setPortsLoading(false);
    }
  }, [copy.portsError]);

  useEffect(() => {
    if (activeTab === 'ports') {
      loadPorts();
    }
  }, [activeTab, loadPorts]);

  useEffect(() => {
    return () => {
      if (confirmTimerRef.current) clearTimeout(confirmTimerRef.current);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const handleTogglePin = () => {
    const next = !pinned;
    setPinned(next);
    if (canSetPinned) {
      window.sysloomDesktop.setHudPinned(next);
    }
  };

  const handleOpenFull = () => {
    if (canOpenFull) {
      window.sysloomDesktop.openFull();
    } else {
      navigate('/');
    }
  };

  const handleHide = () => {
    if (canHideHud) {
      window.sysloomDesktop.hideHud();
    } else {
      navigate('/');
    }
  };

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key !== 'Escape') return;
      if (confirmPid !== null) {
        if (confirmTimerRef.current) clearTimeout(confirmTimerRef.current);
        setConfirmPid(null);
        return;
      }
      if (canHideHud) {
        window.sysloomDesktop.hideHud();
      } else {
        navigate('/');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [confirmPid, canHideHud, navigate]);

  const handleKillPort = async (portItem) => {
    if (!portItem?.pid || busyPid) return;

    if (confirmPid !== portItem.pid) {
      setConfirmPid(portItem.pid);
      if (confirmTimerRef.current) clearTimeout(confirmTimerRef.current);
      confirmTimerRef.current = setTimeout(() => {
        setConfirmPid((cur) => (cur === portItem.pid ? null : cur));
      }, 3000);
      return;
    }

    if (confirmTimerRef.current) clearTimeout(confirmTimerRef.current);
    setConfirmPid(null);
    setBusyPid(portItem.pid);
    setNotice(null);

    try {
      const res = await fetch('/api/procesos/kill', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pid: portItem.pid }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.message || copy.killErr);
      setNotice({ type: 'success', text: copy.killedOk(portItem.localPort) });
      setTimeout(() => loadPorts(), 500);
    } catch (err) {
      setNotice({ type: 'error', text: err.message || copy.killErr });
    } finally {
      setBusyPid(null);
    }
  };

  const handleCopySpec = async () => {
    if (copyState === 'copying') return;
    setCopyState('copying');
    try {
      const res = await fetch('/api/spec-card');
      if (!res.ok) throw new Error(copy.copyErr);
      const data = await res.json();
      const markdown = data?.markdown || '';
      if (!markdown) throw new Error(copy.copyErr);
      const ok = await copyTextWithFallback(markdown);
      if (!ok) throw new Error(copy.copyErr);
      setCopyState('copied');
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopyState('idle'), 2500);
    } catch (err) {
      setCopyState('idle');
      setNotice({ type: 'error', text: err.message || copy.copyErr });
    }
  };

  const latest = live?.latest;
  const connected = Boolean(live?.connected);
  const cpuPct = latest?.cpu?.total ?? 0;
  const ramPct = latest?.memory?.percent ?? 0;
  const ramUsed = latest?.memory?.usedGB ?? '—';
  const ramTotal = latest?.memory?.totalGB ?? '—';
  const netRx = latest?.network?.rxKBps ?? 0;
  const netTx = latest?.network?.txKBps ?? 0;

  const rawProcesses = latest?.processes?.top || latest?.topProcesses || [];
  const topProcesses = rawProcesses
    .filter((p) => !/^(system idle process|idle)$/i.test((p.nombre || p.name || '').trim()))
    .slice(0, 6);

  const barTone = (pct) => (pct >= 85 ? 'high' : pct >= 65 ? 'warn' : '');

  return (
    <div className="hud-viewport">
      <div className="hud-shell">
        <header className="hud-header">
          <div className="hud-brand">
            <BrandLogo size={24} />
            <div className="hud-brand-text">
              <span className="hud-title">{copy.title}</span>
              <span className={`hud-conn ${connected ? 'online' : 'offline'}`}>
                <span className="hud-conn-dot" />
                {connected ? copy.live : copy.connecting}
              </span>
            </div>
          </div>

          <div className="hud-header-actions">
            <button
              type="button"
              className="hud-icon-btn hud-lang-btn"
              onClick={toggleLang}
              title={lang === 'es' ? 'Switch to English' : 'Cambiar a Español'}
              aria-label="Toggle language"
            >
              {lang === 'es' ? 'ES' : 'EN'}
            </button>

            <button
              type="button"
              className="hud-icon-btn"
              onClick={onToggleTheme}
              title={theme === 'light' ? 'Dark mode' : 'Light mode'}
              aria-label="Toggle theme"
            >
              {theme === 'light' ? <Moon size={13} /> : <Sun size={13} />}
            </button>

            {canSetPinned && (
              <button
                type="button"
                className={`hud-icon-btn ${pinned ? 'active' : ''}`}
                onClick={handleTogglePin}
                title={pinned ? copy.unpin : copy.pin}
                aria-label={pinned ? copy.unpin : copy.pin}
              >
                {pinned ? <Pin size={13} /> : <PinOff size={13} />}
              </button>
            )}

            <button
              type="button"
              className="hud-icon-btn"
              onClick={handleOpenFull}
              title={copy.openFull}
              aria-label={copy.openFull}
            >
              <Maximize2 size={13} />
            </button>

            {isElectron && canHideHud && (
              <button
                type="button"
                className="hud-icon-btn"
                onClick={handleHide}
                title={copy.hide}
                aria-label={copy.hide}
              >
                <X size={14} />
              </button>
            )}
          </div>
        </header>

        <section className="hud-metrics">
          <div className="hud-metric-card">
            <div className="hud-metric-top">
              <span className="hud-metric-label">
                <Cpu size={12} />
                {copy.cpu}
              </span>
              <span className="hud-metric-value tabular">
                {latest ? `${cpuPct}%` : '—'}
              </span>
            </div>
            <div className="hud-bar">
              <div
                className={`hud-bar-fill ${barTone(cpuPct)}`}
                style={{ width: `${Math.min(100, Math.max(0, cpuPct))}%` }}
              />
            </div>
          </div>

          <div className="hud-metric-card">
            <div className="hud-metric-top">
              <span className="hud-metric-label">
                <MemoryStick size={12} />
                {copy.ram}
              </span>
              <span className="hud-metric-value tabular">
                {latest ? `${ramPct}%` : '—'}
              </span>
            </div>
            <div className="hud-bar">
              <div
                className={`hud-bar-fill ${barTone(ramPct)}`}
                style={{ width: `${Math.min(100, Math.max(0, ramPct))}%` }}
              />
            </div>
            <div className="hud-metric-sub tabular">
              {latest ? `${ramUsed} / ${ramTotal} GB` : '—'}
            </div>
          </div>

          <div className="hud-metric-card hud-metric-net">
            <div className="hud-metric-top">
              <span className="hud-metric-label">
                <ArrowDownUp size={12} />
                {copy.net}
              </span>
            </div>
            <div className="hud-net-rates tabular">
              <span>↓ {latest ? netRx : '—'} KB/s</span>
              <span>↑ {latest ? netTx : '—'} KB/s</span>
            </div>
          </div>
        </section>

        <div className="hud-tabs-row">
          <div className="hud-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'processes'}
              className={`hud-tab ${activeTab === 'processes' ? 'active' : ''}`}
              onClick={() => setActiveTab('processes')}
            >
              <Activity size={13} />
              {copy.tabProcesses}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'ports'}
              className={`hud-tab ${activeTab === 'ports' ? 'active' : ''}`}
              onClick={() => setActiveTab('ports')}
            >
              <Plug size={13} />
              {copy.tabPorts}
              {ports.length > 0 && <span className="hud-tab-count tabular">{ports.length}</span>}
            </button>
          </div>

          {activeTab === 'ports' && (
            <button
              type="button"
              className="hud-icon-btn"
              onClick={loadPorts}
              disabled={portsLoading}
              title={copy.refreshPorts}
              aria-label={copy.refreshPorts}
            >
              <RefreshCw size={12} className={portsLoading ? 'spin-icon' : ''} />
            </button>
          )}
        </div>

        {notice && (
          <div className={`hud-notice ${notice.type}`} role="status">
            <span>{notice.text}</span>
            <button
              type="button"
              className="hud-notice-close"
              onClick={() => setNotice(null)}
              aria-label="Close"
            >
              <X size={12} />
            </button>
          </div>
        )}

        <main className="hud-list">
          {activeTab === 'processes' && (
            <>
              {topProcesses.length === 0 ? (
                <div className="hud-empty">{copy.emptyProcesses}</div>
              ) : (
                topProcesses.map((p) => {
                  const name = p.nombre || p.name || 'Process';
                  const cpu = Number(p.cpu ?? 0).toFixed(1);
                  const mem = Number(p.mem ?? 0).toFixed(1);
                  return (
                    <div key={`${p.pid}-${name}`} className="hud-row">
                      <div className="hud-row-main">
                        <span className="hud-row-name" title={name}>
                          {name}
                        </span>
                        <span className="hud-row-sub mono tabular">PID {p.pid}</span>
                      </div>
                      <div className="hud-row-stats tabular">
                        <span className="hud-stat-chip">
                          <span className="hud-stat-key">CPU</span> {cpu}%
                        </span>
                        <span className="hud-stat-chip">
                          <span className="hud-stat-key">MEM</span> {mem}%
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </>
          )}

          {activeTab === 'ports' && (
            <>
              {portsLoading && ports.length === 0 ? (
                <div className="hud-empty">{copy.loadingPorts}</div>
              ) : portsError ? (
                <div className="hud-empty">{portsError}</div>
              ) : ports.length === 0 ? (
                <div className="hud-empty">{copy.emptyPorts}</div>
              ) : (
                ports.map((p, idx) => {
                  const isConfirming = confirmPid === p.pid;
                  const isBusy = busyPid === p.pid;
                  const canKill = p.canKill !== false && Number(p.pid) > 4;
                  return (
                    <div
                      key={`${p.protocol}-${p.localPort}-${p.pid}-${idx}`}
                      className="hud-row"
                    >
                      <div className="hud-row-main">
                        <span className="hud-row-name">
                          <span className="mono tabular">:{p.localPort}</span>{' '}
                          <span className="hud-port-proc">{p.processName || 'Unknown'}</span>
                        </span>
                        <span className="hud-row-sub mono tabular">
                          {p.protocol || 'TCP'} · PID {p.pid || '—'}
                        </span>
                      </div>
                      <div className="hud-row-action">
                        {canKill ? (
                          <button
                            type="button"
                            className={`hud-free-btn ${isConfirming ? 'confirm' : ''}`}
                            disabled={isBusy}
                            onClick={() => handleKillPort(p)}
                          >
                            <Power size={11} />
                            {isBusy ? copy.freeing : isConfirming ? copy.confirm : copy.free}
                          </button>
                        ) : (
                          <span className="hud-protected">{copy.protected}</span>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </>
          )}
        </main>

        <footer className="hud-footer">
          <button
            type="button"
            className={`btn btn-secondary hud-footer-btn ${copyState === 'copied' ? 'copied' : ''}`}
            disabled={copyState === 'copying'}
            onClick={handleCopySpec}
          >
            {copyState === 'copied' ? <Check size={13} /> : <Copy size={13} />}
            <span>
              {copyState === 'copied'
                ? copy.copiedSpec
                : copyState === 'copying'
                ? copy.copyingSpec
                : copy.copySpec}
            </span>
          </button>

          <button
            type="button"
            className="btn btn-primary hud-footer-btn"
            onClick={handleOpenFull}
          >
            <span>{copy.openFull}</span>
            <ExternalLink size={12} />
          </button>
        </footer>
      </div>
    </div>
  );
}
