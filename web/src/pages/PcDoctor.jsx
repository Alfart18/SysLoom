import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  RefreshCw,
  Rocket,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Wrench,
  X,
} from 'lucide-react';
import LoadingSkeleton from '../components/LoadingSkeleton';
import { useLanguage } from '../i18n/LanguageContext';

const ROUTE_MAP = {
  '/startup': '/inicio',
  '/drivers': '/controladores',
  '/health': '/salud',
  '/live': '/procesos',
  '/ports': '/procesos',
  '/cleaner': '/limpiador',
};

function formatMB(mb) {
  const val = Number(mb) || 0;
  if (val >= 1024) return `${(val / 1024).toFixed(2)} GB`;
  return `${val.toFixed(1)} MB`;
}

function resolveRoute(target) {
  if (!target || typeof target !== 'string') return '/';
  return ROUTE_MAP[target] || target;
}

const DOCTOR_TEXT = {
  es: {
    pageTitle: 'PC Doctor — Chequeo Guiado',
    pageSubtitle:
      'Auditoría integral de solo lectura con optimización segura en 1 clic (solo categorías allowlisted marcadas como "Seguro")',
    reaudit: 'Re-auditar',
    runFix: 'Aplicar Optimización Segura',
    runningFix: 'Optimizando...',
    loadingMsg: 'Auditando salud, almacenamiento, inicio, controladores y puertos...',
    errorAudit: 'No se pudo ejecutar la auditoría de PC Doctor.',
    errorFix: 'No se pudo aplicar la optimización segura.',
    kpiHealth: 'Salud del Sistema',
    kpiAlerts: (n) => (n === 0 ? 'Sin alertas activas' : `${n} alerta(s) detectada(s)`),
    kpiReclaimable: 'Espacio Recuperable',
    kpiSafeSub: (mb) => `${formatMB(mb)} en categorías seguras`,
    kpiStartup: 'Apps de Inicio Activas',
    kpiStartupSub: (total) => `de ${total} registradas`,
    kpiDrivers: 'Drivers Antiguos',
    kpiDriversSub: (total) => `de ${total} instalados (+3 años)`,
    recsTitle: 'Recomendaciones Priorizadas',
    recsCount: (n) => `${n} hallazgo(s)`,
    selectedCount: (n, mb) => `${n} categoría(s) segura(s) · ${formatMB(mb)}`,
    noSelection: 'Ninguna categoría segura seleccionada',
    emptyRecsTitle: 'Equipo en excelente estado',
    emptyRecsDesc: 'No se detectaron problemas prioritarios ni cachés seguras pendientes por limpiar.',
    safeBadge: 'Seguro · Auto-fix',
    advisoryBadge: 'Revisión guiada',
    severity: {
      high: 'Alta',
      medium: 'Media',
      low: 'Baja',
    },
    openModule: 'Revisar',
    filesLabel: (n) => `${n} archivos`,
    baTitle: 'Resultado: Antes vs. Después',
    baBefore: 'Antes',
    baAfter: 'Después',
    baScore: 'Puntuación de salud',
    baReclaimable: 'Espacio recuperable',
    baFreed: 'Espacio liberado',
    baDelta: 'Variación de salud',
    dismiss: 'Cerrar',
  },
  en: {
    pageTitle: 'PC Doctor — Guided Checkup',
    pageSubtitle:
      'Read-only system audit paired with safe 1-click optimization (allowlisted "Safe" cleanup categories only)',
    reaudit: 'Re-audit',
    runFix: 'Run Safe Optimization',
    runningFix: 'Optimizing...',
    loadingMsg: 'Auditing health, storage, startup apps, drivers, and open ports...',
    errorAudit: 'Could not run the PC Doctor audit.',
    errorFix: 'Could not apply safe optimization.',
    kpiHealth: 'Health Score',
    kpiAlerts: (n) => (n === 0 ? 'No active alerts' : `${n} active alert(s)`),
    kpiReclaimable: 'Reclaimable Space',
    kpiSafeSub: (mb) => `${formatMB(mb)} in safe categories`,
    kpiStartup: 'Startup Apps Enabled',
    kpiStartupSub: (total) => `of ${total} total entries`,
    kpiDrivers: 'Outdated Drivers',
    kpiDriversSub: (total) => `of ${total} installed (3+ yrs)`,
    recsTitle: 'Prioritized Recommendations',
    recsCount: (n) => `${n} finding(s)`,
    selectedCount: (n, mb) => `${n} safe category(ies) · ${formatMB(mb)}`,
    noSelection: 'No safe categories selected',
    emptyRecsTitle: 'System looks healthy',
    emptyRecsDesc: 'No priority issues or safe temporary caches were found during this audit.',
    safeBadge: 'Safe · Auto-fix',
    advisoryBadge: 'Guided review',
    severity: {
      high: 'High',
      medium: 'Medium',
      low: 'Low',
    },
    openModule: 'Review',
    filesLabel: (n) => `${n} files`,
    baTitle: 'Result: Before vs. After',
    baBefore: 'Before',
    baAfter: 'After',
    baScore: 'Health score',
    baReclaimable: 'Reclaimable space',
    baFreed: 'Space freed',
    baDelta: 'Health delta',
    dismiss: 'Close',
  },
};

export default function PcDoctor() {
  const { lang } = useLanguage();
  const copy = DOCTOR_TEXT[lang] || DOCTOR_TEXT.en;

  const [audit, setAudit] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [selectedCleanIds, setSelectedCleanIds] = useState([]);
  const [fixing, setFixing] = useState(false);
  const [fixResult, setFixResult] = useState(null);
  const [notice, setNotice] = useState(null);

  const loadAudit = useCallback(
    async ({ silent = false } = {}) => {
      if (silent) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);
      try {
        const res = await fetch('/api/doctor/audit');
        const body = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(body.message || copy.errorAudit);
        setAudit(body);
        const safeIds = Array.isArray(body?.storage?.safeIds) ? body.storage.safeIds : [];
        setSelectedCleanIds(safeIds);
      } catch (err) {
        setError(err.message || copy.errorAudit);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [copy.errorAudit]
  );

  useEffect(() => {
    loadAudit();
  }, [loadAudit]);

  const safeCategories = useMemo(
    () => (Array.isArray(audit?.storage?.safeCategories) ? audit.storage.safeCategories : []),
    [audit]
  );

  const allSafeIds = useMemo(
    () => (Array.isArray(audit?.storage?.safeIds) ? audit.storage.safeIds : []),
    [audit]
  );

  const selectedSafeMB = useMemo(() => {
    const set = new Set(selectedCleanIds);
    return safeCategories
      .filter((c) => set.has(c.id))
      .reduce((sum, c) => sum + (Number(c.sizeMB) || 0), 0);
  }, [safeCategories, selectedCleanIds]);

  const toggleCleanCategory = (id) => {
    setSelectedCleanIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleAllCleanRec = (targetIds) => {
    const ids = Array.isArray(targetIds) && targetIds.length > 0 ? targetIds : allSafeIds;
    if (ids.length === 0) return;
    const allSelected = ids.every((id) => selectedCleanIds.includes(id));
    if (allSelected) {
      setSelectedCleanIds((prev) => prev.filter((id) => !ids.includes(id)));
    } else {
      setSelectedCleanIds((prev) => Array.from(new Set([...prev, ...ids])));
    }
  };

  const handleRunFix = async () => {
    if (fixing || selectedCleanIds.length === 0) return;
    setFixing(true);
    setNotice(null);
    try {
      const res = await fetch('/api/doctor/fix', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cleanerIds: selectedCleanIds }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.message || copy.errorFix);
      setFixResult(body);
      await loadAudit({ silent: true });
    } catch (err) {
      setNotice({ type: 'error', text: err.message || copy.errorFix });
    } finally {
      setFixing(false);
    }
  };

  const translateGrade = (g) => {
    if (!g) return '—';
    if (lang !== 'en') return g;
    return { Excelente: 'Excellent', Bueno: 'Good', Aceptable: 'Fair', Atención: 'Attention', Crítico: 'Critical' }[g] || g;
  };
  const score = audit?.health?.score ?? 0;
  const grade = translateGrade(audit?.health?.grade);
  const alertsCount = audit?.health?.alertsCount ?? 0;
  const scoreTone = score >= 85 ? 'mint' : score >= 65 ? 'amber' : 'coral';

  const reclaimableMB = audit?.storage?.reclaimableMB ?? 0;
  const safeReclaimableMB = audit?.storage?.safeReclaimableMB ?? 0;
  const startupEnabled = audit?.startup?.enabledCount ?? 0;
  const startupTotal = audit?.startup?.totalCount ?? 0;
  const driversOutdated = audit?.drivers?.outdatedCount ?? 0;
  const driversTotal = audit?.drivers?.totalCount ?? 0;

  const recommendations = Array.isArray(audit?.recommendations) ? audit.recommendations : [];

  const getSeverityPill = (severity) => {
    if (severity === 'high') return 'coral';
    if (severity === 'medium') return 'amber';
    return '';
  };

  const getCategoryIcon = (category) => {
    if (category === 'storage') return Sparkles;
    if (category === 'startup') return Rocket;
    if (category === 'drivers') return Wrench;
    if (category === 'ports') return Activity;
    return ShieldCheck;
  };

  return (
    <div>
      <div className="page-head">
        <div>
          <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Stethoscope size={22} strokeWidth={1.9} />
            {copy.pageTitle}
          </h1>
          <p className="page-subtitle">{copy.pageSubtitle}</p>
        </div>

        <div className="page-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => loadAudit({ silent: true })}
            disabled={loading || refreshing || fixing}
          >
            <RefreshCw size={14} className={refreshing ? 'spin-icon' : ''} />
            {copy.reaudit}
          </button>

          <button
            type="button"
            className="btn btn-primary"
            onClick={handleRunFix}
            disabled={loading || fixing || selectedCleanIds.length === 0}
          >
            {fixing ? (
              <RefreshCw size={14} className="spin-icon" />
            ) : (
              <ShieldCheck size={14} />
            )}
            {fixing ? copy.runningFix : copy.runFix}
          </button>
        </div>
      </div>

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

      {error && (
        <div className="alert-banner error" role="alert">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
            <AlertTriangle size={15} />
            {error}
          </span>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => loadAudit()}
            style={{ padding: '4px 10px', fontSize: '0.76rem' }}
          >
            {copy.reaudit}
          </button>
        </div>
      )}

      {loading && <LoadingSkeleton message={copy.loadingMsg} cards={4} />}

      {!loading && audit && (
        <div className="stack-cards">
          {/* Before vs After Summary */}
          {fixResult && (
            <section className="card doctor-ba-section">
              <div className="card-head">
                <h2 className="card-title">
                  <CheckCircle2 size={17} color="var(--mint)" />
                  {copy.baTitle}
                </h2>
                <button
                  type="button"
                  className="update-dismiss-btn"
                  onClick={() => setFixResult(null)}
                  aria-label={copy.dismiss}
                >
                  <X size={15} />
                </button>
              </div>

              {fixResult.message && <p className="doctor-ba-message">{fixResult.message}</p>}

              <div className="before-after-grid">
                <div className="ba-card">
                  <div className="ba-label">{copy.baBefore}</div>
                  <div className="ba-row">
                    <span>{copy.baScore}</span>
                    <strong className="tabular">
                      {fixResult.before?.score ?? 0}/100 · {fixResult.before?.grade || '—'}
                    </strong>
                  </div>
                  <div className="ba-row">
                    <span>{copy.baReclaimable}</span>
                    <strong className="tabular">
                      {formatMB(fixResult.before?.reclaimableMB)}
                    </strong>
                  </div>
                </div>

                <div className="ba-card ba-card-after">
                  <div className="ba-label">{copy.baAfter}</div>
                  <div className="ba-row">
                    <span>{copy.baScore}</span>
                    <strong className="tabular">
                      {fixResult.after?.score ?? 0}/100 · {fixResult.after?.grade || '—'}
                    </strong>
                  </div>
                  <div className="ba-row">
                    <span>{copy.baReclaimable}</span>
                    <strong className="tabular">
                      {formatMB(fixResult.after?.reclaimableMB)}
                    </strong>
                  </div>
                </div>

                <div className="ba-card ba-card-delta">
                  <div className="ba-label">{copy.baFreed}</div>
                  <div className="ba-delta tabular">{formatMB(fixResult.freedMB)}</div>
                  <div className="ba-delta-sub tabular">
                    {copy.baDelta}:{' '}
                    <span
                      className={
                        (fixResult.scoreDelta ?? 0) > 0
                          ? 'ba-positive'
                          : (fixResult.scoreDelta ?? 0) < 0
                          ? 'ba-negative'
                          : ''
                      }
                    >
                      {(fixResult.scoreDelta ?? 0) > 0 ? '+' : ''}
                      {fixResult.scoreDelta ?? 0}
                    </span>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* KPI Row */}
          <section className="doctor-grid">
            <div className="card kpi-card">
              <div className="kpi-top">
                <div>
                  <div className="kpi-label">{copy.kpiHealth}</div>
                  <div className="kpi-value tabular">
                    {score}/100
                  </div>
                </div>
                <div className="kpi-icon-pill">
                  <ShieldCheck size={18} strokeWidth={1.9} />
                </div>
              </div>
              <div className="doctor-kpi-foot">
                <span className={`pill ${scoreTone}`}>{grade}</span>
                <span className="kpi-meta">{copy.kpiAlerts(alertsCount)}</span>
              </div>
            </div>

            <div className="card kpi-card">
              <div className="kpi-top">
                <div>
                  <div className="kpi-label">{copy.kpiReclaimable}</div>
                  <div className="kpi-value tabular">{formatMB(reclaimableMB)}</div>
                </div>
                <div className="kpi-icon-pill">
                  <Sparkles size={18} strokeWidth={1.9} />
                </div>
              </div>
              <div className="kpi-meta tabular">{copy.kpiSafeSub(safeReclaimableMB)}</div>
            </div>

            <div className="card kpi-card">
              <div className="kpi-top">
                <div>
                  <div className="kpi-label">{copy.kpiStartup}</div>
                  <div className="kpi-value tabular">
                    {startupEnabled} / {startupTotal}
                  </div>
                </div>
                <div className="kpi-icon-pill">
                  <Rocket size={18} strokeWidth={1.9} />
                </div>
              </div>
              <div className="kpi-meta tabular">{copy.kpiStartupSub(startupTotal)}</div>
            </div>

            <div className="card kpi-card">
              <div className="kpi-top">
                <div>
                  <div className="kpi-label">{copy.kpiDrivers}</div>
                  <div className="kpi-value tabular">
                    {driversOutdated} / {driversTotal}
                  </div>
                </div>
                <div className="kpi-icon-pill">
                  <Wrench size={18} strokeWidth={1.9} />
                </div>
              </div>
              <div className="kpi-meta tabular">{copy.kpiDriversSub(driversTotal)}</div>
            </div>
          </section>

          {/* Recommendations Checklist */}
          <section className="card">
            <div className="card-head">
              <h2 className="card-title">
                {copy.recsTitle}
                <span className="pill tabular">{copy.recsCount(recommendations.length)}</span>
              </h2>
              <span className="kpi-meta tabular">
                {selectedCleanIds.length > 0
                  ? copy.selectedCount(selectedCleanIds.length, selectedSafeMB)
                  : copy.noSelection}
              </span>
            </div>

            {recommendations.length === 0 ? (
              <div className="doctor-empty">
                <CheckCircle2 size={20} color="var(--mint)" />
                <div>
                  <div className="doctor-empty-title">{copy.emptyRecsTitle}</div>
                  <div className="doctor-empty-desc">{copy.emptyRecsDesc}</div>
                </div>
              </div>
            ) : (
              <div className="doctor-rec-list">
                {recommendations.map((rec) => {
                  const Icon = getCategoryIcon(rec.category);
                  const title = lang === 'es' ? rec.titleEs || rec.titleEn : rec.titleEn || rec.titleEs;
                  const detail =
                    lang === 'es' ? rec.detailEs || rec.detailEn : rec.detailEn || rec.detailEs;
                  const isClean = rec.actionType === 'clean';
                  const targetIds = Array.isArray(rec.actionTarget) ? rec.actionTarget : allSafeIds;
                  const allChecked =
                    isClean &&
                    targetIds.length > 0 &&
                    targetIds.every((id) => selectedCleanIds.includes(id));
                  const sevClass = getSeverityPill(rec.severity);

                  return (
                    <div key={rec.id} className="doctor-rec">
                      <div className="doctor-rec-main">
                        <div className="doctor-rec-left">
                          {isClean ? (
                            <button
                              type="button"
                              role="checkbox"
                              aria-checked={allChecked}
                              aria-label={title}
                              className={`doctor-checkbox ${allChecked ? 'checked' : ''}`}
                              onClick={() => toggleAllCleanRec(targetIds)}
                            >
                              {allChecked && <Check size={12} strokeWidth={2.6} />}
                            </button>
                          ) : (
                            <div className="doctor-rec-icon">
                              <Icon size={15} strokeWidth={1.9} />
                            </div>
                          )}

                          <div className="doctor-rec-body">
                            <div className="doctor-rec-title-row">
                              <span className="doctor-rec-title">{title}</span>
                              {rec.severity && (
                                <span className={`pill ${sevClass}`}>
                                  {copy.severity[rec.severity] || rec.severity}
                                </span>
                              )}
                              <span className={`pill ${isClean ? 'mint' : ''}`}>
                                {isClean ? copy.safeBadge : copy.advisoryBadge}
                              </span>
                            </div>
                            <p className="doctor-rec-detail">{detail}</p>
                          </div>
                        </div>

                        {!isClean && (
                          <Link
                            to={resolveRoute(rec.actionTarget)}
                            className="btn btn-secondary doctor-rec-action"
                          >
                            {copy.openModule}
                            <ArrowRight size={13} />
                          </Link>
                        )}
                      </div>

                      {isClean && safeCategories.length > 0 && (
                        <div className="doctor-subcats">
                          {safeCategories.map((cat) => {
                            const checked = selectedCleanIds.includes(cat.id);
                            return (
                              <label key={cat.id} className="doctor-subcat-item">
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={() => toggleCleanCategory(cat.id)}
                                />
                                <span className="doctor-subcat-name">{cat.name}</span>
                                <span className="doctor-subcat-meta tabular">
                                  {copy.filesLabel(cat.files)} · {formatMB(cat.sizeMB)}
                                </span>
                              </label>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
