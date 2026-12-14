import React, { useState } from 'react';
import {
  HeartPulse,
  Camera,
  Trash2,
  RefreshCw,
  FileText,
  CheckCircle2,
  AlertTriangle,
  XCircle,
} from 'lucide-react';
import { useApiData } from '../hooks/useApiData';
import DonutGauge from '../components/DonutGauge';
import LoadingSkeleton from '../components/LoadingSkeleton';

export default function HealthSnapshots() {
  const health = useApiData('/api/health-check');
  const snapshots = useApiData('/api/snapshots');
  const [label, setLabel] = useState('');
  const [saving, setSaving] = useState(false);
  const [compareIds, setCompareIds] = useState([]);
  const [notice, setNotice] = useState(null);

  const handleSaveSnapshot = async (e) => {
    e.preventDefault();
    setSaving(true);
    setNotice(null);
    try {
      const res = await fetch('/api/snapshots', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ label }),
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body.message || 'No se pudo guardar la captura.');
      setLabel('');
      setNotice({ type: 'success', text: `Snapshot "${body.label}" guardado correctamente.` });
      await snapshots.reload();
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteSnapshot = async (id) => {
    try {
      await fetch(`/api/snapshots/${id}`, { method: 'DELETE' });
      setCompareIds((prev) => prev.filter((x) => x !== id));
      await snapshots.reload();
    } catch {
      // Ignore
    }
  };

  const toggleCompare = (id) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 2) return [prev[1], id];
      return [...prev, id];
    });
  };

  const snapList = snapshots.data?.snapshots || [];
  const snapA = snapList.find((s) => s.id === compareIds[0]);
  const snapB = snapList.find((s) => s.id === compareIds[1]);

  const scoreColor =
    (health.data?.score ?? 100) >= 85
      ? 'var(--mint)'
      : (health.data?.score ?? 100) >= 65
      ? 'var(--amber)'
      : 'var(--coral)';

  return (
    <div>
      <div className="page-head">
        <div>
          <h1 className="page-title">Salud del Equipo y Snapshots</h1>
          <p className="page-subtitle">
            Diagnóstico inteligente de alertas, capturas históricas para comparar mejoras y reporte técnico PDF
          </p>
        </div>
        <div className="page-actions">
          <a
            href="/api/report?format=pdf"
            target="_blank"
            rel="noreferrer"
            className="btn btn-primary"
          >
            <FileText size={15} />
            Reporte PDF / Imprimir
          </a>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={health.reload}
            disabled={health.refreshing}
          >
            <RefreshCw size={15} className={health.refreshing ? 'spin-icon' : ''} />
            Re-evaluar
          </button>
        </div>
      </div>

      {notice && (
        <div className={`alert-banner ${notice.type}`}>
          <span>{notice.text}</span>
          <button type="button" className="btn btn-secondary" onClick={() => setNotice(null)}>
            Cerrar
          </button>
        </div>
      )}

      {health.loading && <LoadingSkeleton message="Ejecutando diagnóstico completo de salud..." cards={4} />}

      {!health.loading && health.data && (
        <section className="dashboard-split">
          <div className="card">
            <div className="card-head">
              <h2 className="card-title">
                <HeartPulse size={17} color="var(--primary)" />
                Puntuación General
              </h2>
              <span className="pill blue">{health.data.grade}</span>
            </div>

            <DonutGauge
              percent={health.data.score}
              label="Health Score"
              centerValue={`${health.data.score}/100`}
              subText={`Evaluado: ${new Date(health.data.checkedAt).toLocaleTimeString('es-ES')}`}
              color={scoreColor}
              size={172}
            />

            {health.data.battery && (
              <div className="kv-list" style={{ marginTop: 18 }}>
                <div className="kv-row">
                  <span className="kv-key">Batería actual</span>
                  <span className="kv-val tabular">
                    {health.data.battery.percent}% {health.data.battery.isCharging ? '(Cargando)' : ''}
                  </span>
                </div>
                {health.data.battery.healthPct !== null && (
                  <div className="kv-row">
                    <span className="kv-key">Salud de batería</span>
                    <span className="kv-val tabular">{health.data.battery.healthPct}%</span>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="card">
            <div className="card-head">
              <h2 className="card-title">Verificaciones y Recomendaciones</h2>
            </div>
            <div className="kv-list">
              {health.data.checks.map((c, idx) => (
                <div key={idx} className="kv-row" style={{ alignItems: 'flex-start' }}>
                  <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                    {c.status === 'ok' && <CheckCircle2 size={18} color="var(--mint)" style={{ flexShrink: 0, marginTop: 2 }} />}
                    {c.status === 'warning' && <AlertTriangle size={18} color="var(--amber)" style={{ flexShrink: 0, marginTop: 2 }} />}
                    {c.status === 'critical' && <XCircle size={18} color="var(--coral)" style={{ flexShrink: 0, marginTop: 2 }} />}
                    <div>
                      <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{c.title}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{c.detail}</div>
                    </div>
                  </div>
                  <span className="pill" style={{ flexShrink: 0 }}>{c.category}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Snapshots Históricos */}
      <section className="card" style={{ marginBottom: 18 }}>
        <div className="card-head">
          <div>
            <h2 className="card-title">
              <Camera size={17} color="var(--primary)" />
              Snapshots Históricos del Equipo
            </h2>
            <p className="page-subtitle">
              Guarda una captura antes y después de limpiar espacio o actualizar hardware para comparar resultados.
            </p>
          </div>
        </div>

        <form onSubmit={handleSaveSnapshot} className="table-toolbar">
          <div className="filter-input">
            <input
              type="text"
              placeholder="Etiqueta opcional (ej: Antes de limpieza de caché)"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            <Camera size={15} />
            {saving ? 'Guardando...' : 'Guardar Snapshot'}
          </button>
        </form>

        {snapList.length === 0 ? (
          <p className="page-subtitle">Aún no has guardado ningún snapshot. Crea el primero arriba.</p>
        ) : (
          <div className="table-scroll">
            <table className="clean-table">
              <thead>
                <tr>
                  <th>Comparar</th>
                  <th>Etiqueta</th>
                  <th>Fecha</th>
                  <th>Score</th>
                  <th>RAM</th>
                  <th>Disco Libre</th>
                  <th>Programas</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {snapList.map((s) => {
                  const isPicked = compareIds.includes(s.id);
                  return (
                    <tr key={s.id}>
                      <td>
                        <button
                          type="button"
                          className={`btn ${isPicked ? 'btn-primary' : 'btn-secondary'}`}
                          style={{ padding: '4px 10px', fontSize: '0.74rem' }}
                          onClick={() => toggleCompare(s.id)}
                        >
                          {isPicked ? 'Seleccionado' : 'Comparar'}
                        </button>
                      </td>
                      <td><strong>{s.label}</strong></td>
                      <td className="tabular">{new Date(s.createdAt).toLocaleString('es-ES')}</td>
                      <td><span className="pill blue tabular">{s.summary.healthScore}/100</span></td>
                      <td className="tabular">{s.summary.ramPercent}% ({s.summary.ramUsed})</td>
                      <td className="tabular">{s.summary.mainDiskFree} ({s.summary.mainDiskMount})</td>
                      <td className="tabular">{s.summary.installedAppsCount}</td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-danger-soft"
                          onClick={() => handleDeleteSnapshot(s.id)}
                          title="Eliminar snapshot"
                        >
                          <Trash2 size={14} />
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

      {snapA && snapB && (
        <section className="card">
          <div className="card-head">
            <h2 className="card-title">Comparativa Directa</h2>
            <button type="button" className="btn btn-secondary" onClick={() => setCompareIds([])}>
              Limpiar comparativa
            </button>
          </div>
          <div className="table-scroll">
            <table className="clean-table">
              <thead>
                <tr>
                  <th>Métrica</th>
                  <th>{snapA.label}</th>
                  <th>{snapB.label}</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Health Score</td>
                  <td className="tabular"><strong>{snapA.summary.healthScore}/100</strong></td>
                  <td className="tabular"><strong>{snapB.summary.healthScore}/100</strong></td>
                </tr>
                <tr>
                  <td>Uso de RAM</td>
                  <td className="tabular">{snapA.summary.ramPercent}% ({snapA.summary.ramUsed})</td>
                  <td className="tabular">{snapB.summary.ramPercent}% ({snapB.summary.ramUsed})</td>
                </tr>
                <tr>
                  <td>Espacio Libre ({snapA.summary.mainDiskMount})</td>
                  <td className="tabular">{snapA.summary.mainDiskFree}</td>
                  <td className="tabular">{snapB.summary.mainDiskFree}</td>
                </tr>
                <tr>
                  <td>Programas Instalados</td>
                  <td className="tabular">{snapA.summary.installedAppsCount}</td>
                  <td className="tabular">{snapB.summary.installedAppsCount}</td>
                </tr>
                <tr>
                  <td>Apps de Inicio Activas</td>
                  <td className="tabular">{snapA.summary.startupEnabledCount}</td>
                  <td className="tabular">{snapB.summary.startupEnabledCount}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
