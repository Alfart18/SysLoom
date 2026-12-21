import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  FileSearch,
  Globe,
  RefreshCw,
  Shield,
  ShieldAlert,
  ShieldCheck,
  X,
} from 'lucide-react';
import LoadingSkeleton from '../components/LoadingSkeleton';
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

function formatBytes(bytes) {
  const num = Number(bytes);
  if (!Number.isFinite(num) || num < 0) return '—';
  if (num < 1024) return `${num} B`;
  if (num < 1024 * 1024) return `${(num / 1024).toFixed(1)} KB`;
  return `${(num / (1024 * 1024)).toFixed(2)} MB`;
}

function formatDateTime(iso, lang) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString(lang === 'es' ? 'es-ES' : 'en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

function extractFolder(filePath) {
  if (!filePath || typeof filePath !== 'string') return '—';
  const idx = Math.max(filePath.lastIndexOf('\\'), filePath.lastIndexOf('/'));
  return idx > 0 ? filePath.slice(0, idx) : filePath;
}

const SECURITY_TEXT = {
  es: {
    pageTitle: 'Centro de Seguridad',
    pageSubtitle:
      'Auditoría local con Windows Defender, firmas Authenticode y hashes SHA-256 (cero subida de archivos, sin agentes ni bloat de kernel)',
    refresh: 'Actualizar',
    updateSignatures: 'Actualizar Firmas',
    updatingSignatures: 'Actualizando...',
    quickScan: 'Escaneo Rápido',
    scanning: 'Escaneando...',
    openDefender: 'Abrir Seguridad de Windows',
    loadingMsg: 'Consultando Windows Defender, firewall, firmas y puertos expuestos...',
    errorLoad: 'No se pudo cargar el estado de seguridad.',
    errorUpdateSig: 'No se pudieron actualizar las firmas.',
    errorScan: 'No se pudo iniciar el escaneo rápido.',
    errorOpenDefender: 'No se pudo abrir Seguridad de Windows.',
    errorInspect: 'No se pudo inspeccionar el ejecutable.',
    unsupportedTitle: 'No disponible en esta plataforma',
    unsupportedDesc:
      'La integración con Windows Defender, Authenticode y Firewall solo está disponible en Windows. Los puertos expuestos se muestran cuando sea posible.',
    scanRunning: 'Escaneo rápido de Windows Defender en curso...',
    scanCompleted: 'Escaneo rápido de Windows Defender completado.',
    scanError: 'Error durante el escaneo rápido de Windows Defender.',
    dismiss: 'Cerrar',
    kpiScore: 'Puntuación de Seguridad',
    kpiScoreUnavailable: 'No disponible',
    kpiRealTime: 'Protección en Tiempo Real',
    kpiActive: 'Activa',
    kpiDisabled: 'Desactivada',
    kpiUnknown: 'No disponible',
    kpiAntivirusSub: (enabled) => (enabled ? 'Antivirus Defender activo' : 'Servicio inactivo o externo'),
    kpiFirewall: 'Firewall',
    kpiFirewallSub: (d, p, pub) =>
      `Dominio: ${d ? 'Sí' : 'No'} · Privada: ${p ? 'Sí' : 'No'} · Pública: ${pub ? 'Sí' : 'No'}`,
    kpiFirewallProfiles: (active) => `${active}/3 perfiles activos`,
    kpiSignature: 'Antigüedad de Firmas',
    kpiDaysAgo: (days) => (days === 0 ? 'Hoy' : `Hace ${days} día(s)`),
    kpiSigVersion: (ver) => (ver ? `Versión ${ver}` : 'Versión N/D'),
    kpiSigFresh: 'Al día',
    kpiSigAging: 'Por revisar',
    kpiSigOutdated: 'Desactualizada',
    kpiSigUnknown: 'Sin datos',
    gradeMap: {
      Excelente: 'Excelente',
      Bueno: 'Bueno',
      Atención: 'Atención',
      Crítico: 'Crítico',
      'N/A': 'N/D',
    },
    tabProcesses: 'Procesos y Firmas',
    tabPorts: 'Puertos Expuestos (0.0.0.0)',
    tabDetections: 'Detecciones Recientes',
    colProcess: 'Proceso',
    colPid: 'PID',
    colRisk: 'Riesgo',
    colSignature: 'Firma',
    colFolder: 'Carpeta',
    colAction: 'Acción',
    inspectBtn: 'Inspeccionar SHA-256',
    inspectingBtn: 'Calculando...',
    risk: {
      high: 'Alto',
      medium: 'Medio',
      low: 'Bajo',
    },
    sigSigned: 'Firmado',
    sigUnsigned: 'Sin firma',
    sigHashMismatch: 'Alterada',
    sigNotTrusted: 'No confiable',
    sigUnknown: 'Desconocida',
    emptyProcsTitle: 'Sin procesos en carpetas de riesgo',
    emptyProcsDesc: (scanned) =>
      `Se analizaron ${scanned} procesos con ruta visible y ninguno se ejecuta desde Temp, Descargas o Users\\Public.`,
    procsSummary: (total, unsigned) =>
      `${total} ejecutable(s) en rutas temporales/usuario · ${unsigned} sin firma válida`,
    portsNote:
      'Estos puertos escuchan en interfaces abiertas (0.0.0.0, :: o *), por lo que pueden ser accesibles fuera de 127.0.0.1 según tu firewall.',
    openProcessesLink: 'Gestionar en Procesos y Puertos',
    colPort: 'Puerto',
    colProtocol: 'Protocolo',
    colAddress: 'Dirección',
    emptyPortsTitle: 'Sin puertos expuestos en 0.0.0.0 / ::',
    emptyPortsDesc: 'No se detectaron servicios escuchando en todas las interfaces de red.',
    colThreat: 'Amenaza',
    colDetectedAt: 'Fecha de detección',
    colStatus: 'Estado',
    threatMitigated: 'Mitigada',
    threatPending: 'Requiere atención',
    emptyThreatsTitle: 'Sin amenazas recientes',
    emptyThreatsDesc: 'No hay amenazas recientes detectadas por Windows Defender.',
    modalTitle: 'Inspección Local SHA-256',
    modalFile: 'Archivo',
    modalPath: 'Ruta',
    modalSize: 'Tamaño',
    modalSignature: 'Estado de firma',
    modalSigner: 'Firmante',
    modalUnsigned: 'Sin firmante',
    modalHashLabel: 'Hash SHA-256 (calculado localmente)',
    copyHash: 'Copiar SHA-256',
    copiedHash: 'Copiado',
    verifyVt: 'Verificar Hash en VirusTotal',
    vtNote: 'Solo se consulta el hash — tu archivo nunca se sube.',
  },
  en: {
    pageTitle: 'Security Center',
    pageSubtitle:
      'Local auditing via Windows Defender, Authenticode signatures, and SHA-256 hashes (zero file uploads, no kernel bloat)',
    refresh: 'Refresh',
    updateSignatures: 'Update Signatures',
    updatingSignatures: 'Updating...',
    quickScan: 'Quick Scan',
    scanning: 'Scanning...',
    openDefender: 'Open Windows Security',
    loadingMsg: 'Checking Windows Defender, firewall profiles, signatures, and exposed ports...',
    errorLoad: 'Could not load security status.',
    errorUpdateSig: 'Could not update signatures.',
    errorScan: 'Could not start Quick Scan.',
    errorOpenDefender: 'Could not open Windows Security.',
    errorInspect: 'Could not inspect the executable.',
    unsupportedTitle: 'Not available on this platform',
    unsupportedDesc:
      'Windows Defender, Authenticode, and Firewall integration is only available on Windows. Exposed port checks appear where supported.',
    scanRunning: 'Windows Defender Quick Scan is running...',
    scanCompleted: 'Windows Defender Quick Scan completed.',
    scanError: 'Windows Defender Quick Scan encountered an error.',
    dismiss: 'Close',
    kpiScore: 'Security Score',
    kpiScoreUnavailable: 'Unavailable',
    kpiRealTime: 'Real-Time Protection',
    kpiActive: 'Active',
    kpiDisabled: 'Disabled',
    kpiUnknown: 'Unavailable',
    kpiAntivirusSub: (enabled) => (enabled ? 'Defender antivirus active' : 'Service inactive or third-party'),
    kpiFirewall: 'Firewall',
    kpiFirewallSub: (d, p, pub) =>
      `Domain: ${d ? 'On' : 'Off'} · Private: ${p ? 'On' : 'Off'} · Public: ${pub ? 'On' : 'Off'}`,
    kpiFirewallProfiles: (active) => `${active}/3 profiles active`,
    kpiSignature: 'Signature Age',
    kpiDaysAgo: (days) => (days === 0 ? 'Today' : `${days} day(s) ago`),
    kpiSigVersion: (ver) => (ver ? `Version ${ver}` : 'Version N/A'),
    kpiSigFresh: 'Up to date',
    kpiSigAging: 'Aging',
    kpiSigOutdated: 'Outdated',
    kpiSigUnknown: 'No data',
    gradeMap: {
      Excelente: 'Excellent',
      Bueno: 'Good',
      Atención: 'Attention',
      Crítico: 'Critical',
      'N/A': 'N/A',
    },
    tabProcesses: 'Suspicious Processes & Signatures',
    tabPorts: 'Exposed Ports (0.0.0.0)',
    tabDetections: 'Recent Detections',
    colProcess: 'Process',
    colPid: 'PID',
    colRisk: 'Risk',
    colSignature: 'Signature',
    colFolder: 'Folder',
    colAction: 'Action',
    inspectBtn: 'Inspect SHA-256',
    inspectingBtn: 'Hashing...',
    risk: {
      high: 'High',
      medium: 'Medium',
      low: 'Low',
    },
    sigSigned: 'Signed',
    sigUnsigned: 'Not signed',
    sigHashMismatch: 'Hash mismatch',
    sigNotTrusted: 'Not trusted',
    sigUnknown: 'Unknown',
    emptyProcsTitle: 'No processes in risky folders',
    emptyProcsDesc: (scanned) =>
      `Scanned ${scanned} processes with visible paths and none are running from Temp, Downloads, or Users\\Public.`,
    procsSummary: (total, unsigned) =>
      `${total} executable(s) in temp/user paths · ${unsigned} unsigned`,
    portsNote:
      'These ports bind to open interfaces (0.0.0.0, ::, or *), meaning they can be reached beyond 127.0.0.1 depending on your firewall rules.',
    openProcessesLink: 'Control in Processes & Ports',
    colPort: 'Port',
    colProtocol: 'Protocol',
    colAddress: 'Address',
    emptyPortsTitle: 'No exposed ports on 0.0.0.0 / ::',
    emptyPortsDesc: 'No services were detected listening on all network interfaces.',
    colThreat: 'Threat',
    colDetectedAt: 'Detected',
    colStatus: 'Status',
    threatMitigated: 'Mitigated',
    threatPending: 'Needs attention',
    emptyThreatsTitle: 'All clear',
    emptyThreatsDesc: 'No recent threats detected by Windows Defender.',
    modalTitle: 'Local SHA-256 Inspection',
    modalFile: 'File',
    modalPath: 'Path',
    modalSize: 'Size',
    modalSignature: 'Signature status',
    modalSigner: 'Signer',
    modalUnsigned: 'No signer',
    modalHashLabel: 'SHA-256 Hash (computed locally)',
    copyHash: 'Copy SHA-256',
    copiedHash: 'Copied',
    verifyVt: 'Verify Hash on VirusTotal',
    vtNote: 'Only the hash is checked — your file is never uploaded.',
  },
};

export default function SecurityCenter() {
  const { lang } = useLanguage();
  const copy = SECURITY_TEXT[lang] || SECURITY_TEXT.en;

  const [status, setStatus] = useState(null);
  const [audit, setAudit] = useState(null);
  const [scanState, setScanState] = useState({ status: 'idle', message: '' });
  const [activeTab, setActiveTab] = useState('processes');

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updatingSig, setUpdatingSig] = useState(false);
  const [startingScan, setStartingScan] = useState(false);
  const [openingDefender, setOpeningDefender] = useState(false);

  const [inspectingId, setInspectingId] = useState(null);
  const [inspected, setInspected] = useState(null);
  const [copiedHash, setCopiedHash] = useState(false);

  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(null);

  const copyTimerRef = useRef(null);
  const prevScanStatusRef = useRef('idle');

  const loadAll = useCallback(
    async ({ silent = false } = {}) => {
      if (silent) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);
      try {
        const [statusRes, auditRes, scanRes] = await Promise.all([
          fetch('/api/security/status'),
          fetch('/api/security/audit'),
          fetch('/api/security/scan-state').catch(() => null),
        ]);

        const statusBody = await statusRes.json().catch(() => ({}));
        const auditBody = await auditRes.json().catch(() => ({}));

        if (!statusRes.ok) throw new Error(statusBody.message || copy.errorLoad);
        if (!auditRes.ok) throw new Error(auditBody.message || copy.errorLoad);

        setStatus(statusBody);
        setAudit(auditBody);

        if (scanRes && scanRes.ok) {
          const scanBody = await scanRes.json().catch(() => null);
          if (scanBody?.status) {
            setScanState(scanBody);
            prevScanStatusRef.current = scanBody.status;
          }
        }
      } catch (err) {
        setError(err.message || copy.errorLoad);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [copy.errorLoad]
  );

  useEffect(() => {
    loadAll();
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, [loadAll]);

  // Poll scan-state every 3s while Quick Scan is running
  useEffect(() => {
    if (scanState?.status !== 'running') return undefined;

    const timer = setInterval(async () => {
      try {
        const res = await fetch('/api/security/scan-state');
        if (!res.ok) return;
        const body = await res.json().catch(() => null);
        if (!body?.status) return;
        const wasRunning = prevScanStatusRef.current === 'running';
        prevScanStatusRef.current = body.status;
        setScanState(body);
        if (wasRunning && body.status !== 'running') {
          loadAll({ silent: true });
        }
      } catch {
        // Ignore transient polling failures
      }
    }, 3000);

    return () => clearInterval(timer);
  }, [scanState?.status, loadAll]);

  // Close modal with Escape key
  useEffect(() => {
    if (!inspected) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setInspected(null);
        setCopiedHash(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [inspected]);

  const handleUpdateSignatures = async () => {
    if (updatingSig) return;
    setUpdatingSig(true);
    setNotice(null);
    try {
      const res = await fetch('/api/security/update-signatures', { method: 'POST' });
      const body = await res.json().catch(() => ({}));
      if (!res.ok || body.ok === false) {
        throw new Error(body.message || copy.errorUpdateSig);
      }
      setNotice({ type: 'success', text: body.message || copy.updateSignatures });
      await loadAll({ silent: true });
    } catch (err) {
      setNotice({ type: 'error', text: err.message || copy.errorUpdateSig });
    } finally {
      setUpdatingSig(false);
    }
  };

  const handleQuickScan = async () => {
    if (startingScan || scanState?.status === 'running') return;
    setStartingScan(true);
    setNotice(null);
    try {
      const res = await fetch('/api/security/quick-scan', { method: 'POST' });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(body.message || copy.errorScan);
      }
      const nextState = body.state || body;
      if (nextState?.status) {
        prevScanStatusRef.current = nextState.status;
        setScanState(nextState);
      }
    } catch (err) {
      setNotice({ type: 'error', text: err.message || copy.errorScan });
    } finally {
      setStartingScan(false);
    }
  };

  const handleOpenDefender = async () => {
    if (openingDefender) return;
    setOpeningDefender(true);
    setNotice(null);
    try {
      const res = await fetch('/api/security/open-defender', { method: 'POST' });
      const body = await res.json().catch(() => ({}));
      if (!res.ok || body.ok === false) {
        throw new Error(body.message || copy.errorOpenDefender);
      }
      if (body.message) {
        setNotice({ type: 'success', text: body.message });
      }
    } catch (err) {
      setNotice({ type: 'error', text: err.message || copy.errorOpenDefender });
    } finally {
      setOpeningDefender(false);
    }
  };

  const handleInspect = async (id) => {
    if (!id || inspectingId) return;
    setInspectingId(id);
    setNotice(null);
    setCopiedHash(false);
    try {
      const res = await fetch('/api/security/inspect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(body.message || copy.errorInspect);
      }
      setInspected(body);
    } catch (err) {
      setNotice({ type: 'error', text: err.message || copy.errorInspect });
    } finally {
      setInspectingId(null);
    }
  };

  const handleCopyHash = async () => {
    if (!inspected?.sha256) return;
    const ok = await copyTextWithFallback(inspected.sha256);
    if (!ok) return;
    setCopiedHash(true);
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => {
      setCopiedHash(false);
    }, 2000);
  };

  const unsupported = status?.supported === false;
  const defender = status?.defender || null;
  const firewall = status?.firewall || null;
  const threats = useMemo(() => (Array.isArray(status?.threats) ? status.threats : []), [status]);
  const suspiciousProcesses = useMemo(
    () => (Array.isArray(audit?.suspiciousProcesses) ? audit.suspiciousProcesses : []),
    [audit]
  );
  const exposedPorts = useMemo(
    () => (Array.isArray(audit?.exposedPorts) ? audit.exposedPorts : []),
    [audit]
  );

  const score = typeof status?.securityScore === 'number' ? status.securityScore : null;
  const gradeLabel = copy.gradeMap[status?.grade] || status?.grade || '—';
  const scoreTone =
    score === null ? '' : score >= 85 ? 'mint' : score >= 60 ? 'amber' : 'coral';

  const realTimeEnabled = defender ? Boolean(defender.realTimeProtectionEnabled) : null;
  const fwActiveCount = firewall
    ? [firewall.domain, firewall.private, firewall.public].filter(Boolean).length
    : null;
  const sigAgeDays =
    typeof defender?.signatureAgeDays === 'number' ? defender.signatureAgeDays : null;
  const sigTone =
    sigAgeDays === null ? '' : sigAgeDays <= 3 ? 'mint' : sigAgeDays <= 7 ? 'amber' : 'coral';

  const getSignatureBadge = (sigStatus) => {
    if (sigStatus === 'Valid') return { label: copy.sigSigned, tone: 'mint' };
    if (sigStatus === 'NotSigned') return { label: copy.sigUnsigned, tone: 'coral' };
    if (sigStatus === 'HashMismatch') return { label: copy.sigHashMismatch, tone: 'coral' };
    if (sigStatus === 'NotTrusted') return { label: copy.sigNotTrusted, tone: 'coral' };
    return { label: sigStatus || copy.sigUnknown, tone: 'amber' };
  };

  const getRiskBadge = (riskLevel) => {
    if (riskLevel === 'high') return { label: copy.risk.high, tone: 'coral' };
    if (riskLevel === 'medium') return { label: copy.risk.medium, tone: 'amber' };
    return { label: copy.risk.low, tone: '' };
  };

  const scanStatus = scanState?.status || 'idle';
  const isScanRunning = scanStatus === 'running';

  return (
    <div>
      <div className="page-head">
        <div>
          <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Shield size={22} strokeWidth={1.9} />
            {copy.pageTitle}
          </h1>
          <p className="page-subtitle">{copy.pageSubtitle}</p>
        </div>

        <div className="page-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => loadAll({ silent: true })}
            disabled={loading || refreshing}
          >
            <RefreshCw size={14} className={refreshing ? 'spin-icon' : ''} />
            {copy.refresh}
          </button>

          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleUpdateSignatures}
            disabled={loading || unsupported || updatingSig}
          >
            <RefreshCw size={14} className={updatingSig ? 'spin-icon' : ''} />
            {updatingSig ? copy.updatingSignatures : copy.updateSignatures}
          </button>

          <button
            type="button"
            className="btn btn-primary"
            onClick={handleQuickScan}
            disabled={loading || unsupported || startingScan || isScanRunning}
          >
            {isScanRunning || startingScan ? (
              <RefreshCw size={14} className="spin-icon" />
            ) : (
              <ShieldCheck size={14} />
            )}
            {isScanRunning || startingScan ? copy.scanning : copy.quickScan}
          </button>

          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleOpenDefender}
            disabled={loading || unsupported || openingDefender}
          >
            <ExternalLink size={14} />
            {copy.openDefender}
          </button>
        </div>
      </div>

      {/* Scan State Banner */}
      {scanStatus !== 'idle' && (
        <div
          className={`sec-scan-banner ${scanStatus === 'completed' ? 'completed' : scanStatus === 'error' ? 'error' : ''}`}
          role="status"
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 9 }}>
            {scanStatus === 'running' && <RefreshCw size={15} className="spin-icon" />}
            {scanStatus === 'completed' && <CheckCircle2 size={15} />}
            {scanStatus === 'error' && <AlertTriangle size={15} />}
            <span>
              {scanState.message ||
                (scanStatus === 'running'
                  ? copy.scanRunning
                  : scanStatus === 'completed'
                  ? copy.scanCompleted
                  : copy.scanError)}
            </span>
          </span>
          {scanStatus !== 'running' && (
            <button
              type="button"
              className="update-dismiss-btn"
              onClick={() => setScanState({ status: 'idle', message: '' })}
              aria-label={copy.dismiss}
            >
              <X size={15} />
            </button>
          )}
        </div>
      )}

      {/* Action Notices */}
      {notice && (
        <div className={`alert-banner ${notice.type}`} role="alert">
          <span>{notice.text}</span>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setNotice(null)}
            style={{ padding: '4px 10px', fontSize: '0.76rem' }}
          >
            {copy.dismiss}
          </button>
        </div>
      )}

      {/* Load Errors */}
      {error && (
        <div className="alert-banner error" role="alert">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
            <AlertTriangle size={15} />
            {error}
          </span>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => loadAll()}
            style={{ padding: '4px 10px', fontSize: '0.76rem' }}
          >
            {copy.refresh}
          </button>
        </div>
      )}

      {loading && <LoadingSkeleton message={copy.loadingMsg} cards={4} />}

      {!loading && status && (
        <div className="stack-cards">
          {/* Non-Windows Fallback Banner */}
          {unsupported && (
            <div className="sec-scan-banner unsupported" role="note">
              <span style={{ display: 'inline-flex', alignItems: 'flex-start', gap: 10 }}>
                <ShieldAlert size={16} style={{ marginTop: 2, flexShrink: 0 }} />
                <span>
                  <strong style={{ display: 'block' }}>{copy.unsupportedTitle}</strong>
                  <span>{status.message || copy.unsupportedDesc}</span>
                </span>
              </span>
            </div>
          )}

          {/* Status Message when Defender unavailable on Windows */}
          {!unsupported && status.message && (
            <div className="sec-scan-banner unsupported" role="note">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 9 }}>
                <AlertTriangle size={15} />
                <span>{status.message}</span>
              </span>
            </div>
          )}

          {/* 4 KPI Cards */}
          <section className="doctor-grid">
            <div className="card kpi-card">
              <div className="kpi-top">
                <div>
                  <div className="kpi-label">{copy.kpiScore}</div>
                  <div className="kpi-value tabular">
                    {score !== null ? `${score}/100` : '—'}
                  </div>
                </div>
                <div className="kpi-icon-pill">
                  <Shield size={18} strokeWidth={1.9} />
                </div>
              </div>
              <div className="doctor-kpi-foot">
                <span className={`pill ${scoreTone}`}>{score !== null ? gradeLabel : copy.kpiScoreUnavailable}</span>
              </div>
            </div>

            <div className="card kpi-card">
              <div className="kpi-top">
                <div>
                  <div className="kpi-label">{copy.kpiRealTime}</div>
                  <div className="kpi-value">
                    {realTimeEnabled === null
                      ? '—'
                      : realTimeEnabled
                      ? copy.kpiActive
                      : copy.kpiDisabled}
                  </div>
                </div>
                <div className="kpi-icon-pill">
                  <ShieldCheck size={18} strokeWidth={1.9} />
                </div>
              </div>
              <div className="doctor-kpi-foot">
                {realTimeEnabled !== null ? (
                  <span className={`pill ${realTimeEnabled ? 'mint' : 'coral'}`}>
                    {realTimeEnabled ? copy.kpiActive : copy.kpiDisabled}
                  </span>
                ) : (
                  <span className="pill">{copy.kpiUnknown}</span>
                )}
                <span className="kpi-meta">{copy.kpiAntivirusSub(Boolean(defender?.antivirusEnabled))}</span>
              </div>
            </div>

            <div className="card kpi-card">
              <div className="kpi-top">
                <div>
                  <div className="kpi-label">{copy.kpiFirewall}</div>
                  <div className="kpi-value tabular">
                    {fwActiveCount !== null ? `${fwActiveCount}/3` : '—'}
                  </div>
                </div>
                <div className="kpi-icon-pill">
                  <Globe size={18} strokeWidth={1.9} />
                </div>
              </div>
              <div className="kpi-meta tabular">
                {firewall
                  ? copy.kpiFirewallSub(firewall.domain, firewall.private, firewall.public)
                  : copy.kpiUnknown}
              </div>
            </div>

            <div className="card kpi-card">
              <div className="kpi-top">
                <div>
                  <div className="kpi-label">{copy.kpiSignature}</div>
                  <div className="kpi-value tabular">
                    {sigAgeDays !== null ? copy.kpiDaysAgo(sigAgeDays) : '—'}
                  </div>
                </div>
                <div className="kpi-icon-pill">
                  <FileSearch size={18} strokeWidth={1.9} />
                </div>
              </div>
              <div className="doctor-kpi-foot">
                <span className={`pill ${sigTone}`}>
                  {sigAgeDays === null
                    ? copy.kpiSigUnknown
                    : sigAgeDays <= 3
                      ? copy.kpiSigFresh
                      : sigAgeDays <= 7
                        ? copy.kpiSigAging
                        : copy.kpiSigOutdated}
                </span>
                <span className="kpi-meta tabular">
                  {copy.kpiSigVersion(defender?.signatureVersion)}
                </span>
              </div>
            </div>
          </section>

          {/* Segmented Tabs */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
            <div className="segmented" role="tablist" aria-label={copy.pageTitle}>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'processes'}
                className={`segmented-btn ${activeTab === 'processes' ? 'active' : ''}`}
                onClick={() => setActiveTab('processes')}
              >
                <FileSearch size={14} />
                {copy.tabProcesses}
                <span className="pill tabular" style={{ padding: '0 6px', fontSize: '0.68rem' }}>
                  {suspiciousProcesses.length}
                </span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'ports'}
                className={`segmented-btn ${activeTab === 'ports' ? 'active' : ''}`}
                onClick={() => setActiveTab('ports')}
              >
                <Globe size={14} />
                {copy.tabPorts}
                <span className="pill tabular" style={{ padding: '0 6px', fontSize: '0.68rem' }}>
                  {exposedPorts.length}
                </span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'detections'}
                className={`segmented-btn ${activeTab === 'detections' ? 'active' : ''}`}
                onClick={() => setActiveTab('detections')}
              >
                <ShieldAlert size={14} />
                {copy.tabDetections}
                <span className="pill tabular" style={{ padding: '0 6px', fontSize: '0.68rem' }}>
                  {threats.length}
                </span>
              </button>
            </div>
          </div>

          {/* Tab 1: Suspicious Processes & Signatures */}
          {activeTab === 'processes' && (
            <section className="card">
              <div className="card-head">
                <h2 className="card-title">{copy.tabProcesses}</h2>
                <span className="kpi-meta tabular">
                  {copy.procsSummary(
                    audit?.summary?.totalRisky ?? suspiciousProcesses.length,
                    audit?.summary?.unsignedRisky ?? 0
                  )}
                </span>
              </div>

              {suspiciousProcesses.length === 0 ? (
                <div className="sec-empty">
                  <CheckCircle2 size={20} color="var(--mint)" />
                  <div>
                    <div className="doctor-empty-title">{copy.emptyProcsTitle}</div>
                    <div className="doctor-empty-desc">
                      {copy.emptyProcsDesc(audit?.scannedProcesses ?? 0)}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="table-scroll">
                  <table className="clean-table">
                    <thead>
                      <tr>
                        <th>{copy.colProcess}</th>
                        <th>{copy.colPid}</th>
                        <th>{copy.colRisk}</th>
                        <th>{copy.colSignature}</th>
                        <th>{copy.colFolder}</th>
                        <th>{copy.colAction}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {suspiciousProcesses.map((proc) => {
                        const risk = getRiskBadge(proc.riskLevel);
                        const sig = getSignatureBadge(proc.signatureStatus);
                        const isBusy = inspectingId === proc.id;
                        const reason = lang === 'es' ? proc.reasonEs : proc.reasonEn;
                        return (
                          <tr key={proc.id}>
                            <td>
                              <div style={{ fontWeight: 600 }}>{proc.name}</div>
                              {reason && (
                                <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginTop: 2 }}>
                                  {reason}
                                </div>
                              )}
                            </td>
                            <td className="mono tabular">{proc.pid}</td>
                            <td>
                              <span className={`pill ${risk.tone}`}>{risk.label}</span>
                            </td>
                            <td>
                              <span className={`pill ${sig.tone}`}>{sig.label}</span>
                              {proc.signer && (
                                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 2 }}>
                                  {proc.signer}
                                </div>
                              )}
                            </td>
                            <td className="sec-path-cell mono" title={proc.path}>
                              {extractFolder(proc.path)}
                            </td>
                            <td>
                              <button
                                type="button"
                                className="btn btn-secondary"
                                style={{ padding: '5px 10px', fontSize: '0.76rem', whiteSpace: 'nowrap' }}
                                onClick={() => handleInspect(proc.id)}
                                disabled={Boolean(inspectingId)}
                              >
                                {isBusy ? (
                                  <RefreshCw size={13} className="spin-icon" />
                                ) : (
                                  <FileSearch size={13} />
                                )}
                                {isBusy ? copy.inspectingBtn : copy.inspectBtn}
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}

          {/* Tab 2: Exposed Ports (0.0.0.0) */}
          {activeTab === 'ports' && (
            <section className="card">
              <div className="card-head">
                <h2 className="card-title">{copy.tabPorts}</h2>
                <Link to="/procesos" className="btn btn-secondary" style={{ padding: '5px 10px', fontSize: '0.76rem' }}>
                  {copy.openProcessesLink}
                  <ArrowRight size={13} />
                </Link>
              </div>

              <div className="sec-note-bar">
                <span>{copy.portsNote}</span>
              </div>

              {exposedPorts.length === 0 ? (
                <div className="sec-empty">
                  <CheckCircle2 size={20} color="var(--mint)" />
                  <div>
                    <div className="doctor-empty-title">{copy.emptyPortsTitle}</div>
                    <div className="doctor-empty-desc">{copy.emptyPortsDesc}</div>
                  </div>
                </div>
              ) : (
                <div className="table-scroll">
                  <table className="clean-table">
                    <thead>
                      <tr>
                        <th>{copy.colPort}</th>
                        <th>{copy.colProtocol}</th>
                        <th>{copy.colAddress}</th>
                        <th>{copy.colProcess}</th>
                        <th>{copy.colPid}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {exposedPorts.map((item, idx) => (
                        <tr key={`${item.protocol}-${item.address}-${item.port}-${item.pid}-${idx}`}>
                          <td className="mono tabular" style={{ fontWeight: 700 }}>
                            {item.port}
                          </td>
                          <td>
                            <span className="pill">{item.protocol || 'TCP'}</span>
                          </td>
                          <td className="mono">{item.address}</td>
                          <td style={{ fontWeight: 500 }}>{item.processName || '—'}</td>
                          <td className="mono tabular">{item.pid || '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}

          {/* Tab 3: Recent Detections */}
          {activeTab === 'detections' && (
            <section className="card">
              <div className="card-head">
                <h2 className="card-title">{copy.tabDetections}</h2>
              </div>

              {threats.length === 0 ? (
                <div className="sec-empty">
                  <CheckCircle2 size={20} color="var(--mint)" />
                  <div>
                    <div className="doctor-empty-title">{copy.emptyThreatsTitle}</div>
                    <div className="doctor-empty-desc">{copy.emptyThreatsDesc}</div>
                  </div>
                </div>
              ) : (
                <div className="table-scroll">
                  <table className="clean-table">
                    <thead>
                      <tr>
                        <th>{copy.colThreat}</th>
                        <th>{copy.colDetectedAt}</th>
                        <th>{copy.colStatus}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {threats.map((threat, idx) => (
                        <tr key={`${threat.threatName}-${threat.initialDetectionTime || idx}`}>
                          <td>
                            <div style={{ fontWeight: 600 }}>{threat.threatName}</div>
                            {Array.isArray(threat.resources) && threat.resources.length > 0 && (
                              <div
                                className="mono"
                                style={{ fontSize: '0.73rem', color: 'var(--text-muted)', marginTop: 2, wordBreak: 'break-all' }}
                              >
                                {threat.resources[0]}
                              </div>
                            )}
                          </td>
                          <td className="tabular">
                            {formatDateTime(threat.initialDetectionTime, lang)}
                          </td>
                          <td>
                            <span className={`pill ${threat.actionSuccess ? 'mint' : 'coral'}`}>
                              {threat.actionSuccess ? copy.threatMitigated : copy.threatPending}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}
        </div>
      )}

      {/* SHA-256 Inspection Modal */}
      {inspected && (
        <div
          className="sec-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="sec-inspect-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setInspected(null);
              setCopiedHash(false);
            }
          }}
        >
          <div className="sec-modal">
            <div className="sec-modal-head">
              <div>
                <h2 id="sec-inspect-title" className="modal-title" style={{ marginBottom: 2 }}>
                  <FileSearch size={18} strokeWidth={1.9} />
                  {copy.modalTitle}
                </h2>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  {inspected.name}
                </div>
              </div>
              <button
                type="button"
                className="update-dismiss-btn"
                onClick={() => {
                  setInspected(null);
                  setCopiedHash(false);
                }}
                aria-label={copy.dismiss}
              >
                <X size={16} />
              </button>
            </div>

            <div className="kv-list" style={{ marginBottom: 16 }}>
              <div className="kv-row">
                <span className="kv-key">{copy.modalFile}</span>
                <span className="kv-val">{inspected.name}</span>
              </div>
              <div className="kv-row">
                <span className="kv-key">{copy.modalPath}</span>
                <span className="kv-val mono" style={{ fontSize: '0.76rem' }}>{inspected.path}</span>
              </div>
              <div className="kv-row">
                <span className="kv-key">{copy.modalSize}</span>
                <span className="kv-val tabular">{formatBytes(inspected.sizeBytes)}</span>
              </div>
              <div className="kv-row">
                <span className="kv-key">{copy.modalSignature}</span>
                <span className="kv-val">
                  {(() => {
                    const sig = getSignatureBadge(inspected.signatureStatus);
                    return <span className={`pill ${sig.tone}`}>{sig.label}</span>;
                  })()}
                </span>
              </div>
              <div className="kv-row">
                <span className="kv-key">{copy.modalSigner}</span>
                <span className="kv-val">{inspected.signer || copy.modalUnsigned}</span>
              </div>
            </div>

            <div style={{ marginBottom: 16 }}>
              <div className="control-label" style={{ marginBottom: 6 }}>
                {copy.modalHashLabel}
              </div>
              <div className="sec-hash-box">
                <span className="sec-hash-value">{inspected.sha256}</span>
                <button
                  type="button"
                  className={`btn btn-secondary ${copiedHash ? 'copied' : ''}`}
                  style={{ padding: '5px 10px', fontSize: '0.75rem', flexShrink: 0 }}
                  onClick={handleCopyHash}
                >
                  {copiedHash ? <Check size={13} /> : <Copy size={13} />}
                  {copiedHash ? copy.copiedHash : copy.copyHash}
                </button>
              </div>
              <p className="sec-hash-note">{copy.vtNote}</p>
            </div>

            <div className="modal-actions" style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
              <a
                href={inspected.virusTotalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary"
              >
                {copy.verifyVt}
                <ArrowUpRight size={14} />
              </a>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setInspected(null);
                  setCopiedHash(false);
                }}
              >
                {copy.dismiss}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
