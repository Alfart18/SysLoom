import React, { useEffect, useState } from 'react';
import { Sparkles, Trash2, RefreshCw, CheckSquare, Square } from 'lucide-react';
import { useApiData } from '../hooks/useApiData';
import LoadingSkeleton from '../components/LoadingSkeleton';
import ConfirmModal from '../components/ConfirmModal';

export default function StorageCleaner() {
  const { data, loading, refreshing, error, reload } = useApiData('/api/cleaner/scan');
  const [selected, setSelected] = useState([]);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [cleaning, setCleaning] = useState(false);
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    if (data?.categories) {
      setSelected(
        data.categories
          .filter((c) => c.canClean && c.risk === 'Seguro')
          .map((c) => c.id)
      );
    }
  }, [data]);

  const toggleSelect = (id) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const selectedSizeMB = (data?.categories || [])
    .filter((c) => selected.includes(c.id))
    .reduce((acc, c) => acc + c.sizeMB, 0);

  const handleClean = async () => {
    setCleaning(true);
    setNotice(null);
    try {
      const res = await fetch('/api/cleaner/clean', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: selected }),
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body.message || 'No se pudo completar la limpieza.');
      setNotice({ type: 'success', text: body.message });
      setConfirmOpen(false);
      await reload();
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
      setConfirmOpen(false);
    } finally {
      setCleaning(false);
    }
  };

  return (
    <div>
      <div className="page-head">
        <div>
          <h1 className="page-title">Limpiador Seguro de Espacio</h1>
          <p className="page-subtitle">
            Analiza archivos temporales, cachés de desarrollo y papelera para recuperar espacio de forma controlada
          </p>
        </div>
        <div className="page-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={reload}
            disabled={loading || refreshing || cleaning}
          >
            <RefreshCw size={15} className={refreshing ? 'spin-icon' : ''} />
            Re-escanear
          </button>
          <button
            type="button"
            className="btn btn-primary"
            disabled={loading || selected.length === 0 || cleaning}
            onClick={() => setConfirmOpen(true)}
          >
            <Trash2 size={15} />
            Limpiar selección ({selectedSizeMB.toFixed(1)} MB)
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

      {loading && <LoadingSkeleton message="Analizando carpetas temporales y cachés..." cards={4} />}

      {!loading && error && (
        <div className="alert-banner error">
          <span>Error: {error}</span>
          <button type="button" className="btn btn-secondary" onClick={reload}>
            Reintentar
          </button>
        </div>
      )}

      {!loading && !error && data && (
        <div className="stack-cards">
          <section className="card">
            <div className="card-head">
              <h2 className="card-title">
                <Sparkles size={17} color="var(--primary)" />
                Espacio Recuperable Detectado
              </h2>
              <span className="pill blue tabular" style={{ fontSize: '0.85rem' }}>
                Total: {data.totalMB} MB
              </span>
            </div>

            <div className="table-scroll">
              <table className="clean-table">
                <thead>
                  <tr>
                    <th style={{ width: 42 }}></th>
                    <th>Categoría</th>
                    <th>Ubicación</th>
                    <th>Archivos</th>
                    <th>Tamaño</th>
                    <th>Nivel</th>
                  </tr>
                </thead>
                <tbody>
                  {data.categories.map((cat) => {
                    const checked = selected.includes(cat.id);
                    return (
                      <tr
                        key={cat.id}
                        style={{ cursor: cat.canClean ? 'pointer' : 'default', opacity: cat.canClean ? 1 : 0.6 }}
                        onClick={() => cat.canClean && toggleSelect(cat.id)}
                      >
                        <td>
                          {cat.canClean ? (
                            checked ? (
                              <CheckSquare size={18} color="var(--primary)" />
                            ) : (
                              <Square size={18} color="var(--text-muted)" />
                            )
                          ) : (
                            <Square size={18} color="var(--border-strong)" />
                          )}
                        </td>
                        <td>
                          <div style={{ fontWeight: 600 }}>{cat.name}</div>
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                            {cat.description}
                          </div>
                        </td>
                        <td className="mono" style={{ color: 'var(--text-muted)', maxWidth: 260, wordBreak: 'break-all' }}>
                          {cat.path}
                        </td>
                        <td className="tabular">{cat.files.toLocaleString('es-ES')}</td>
                        <td className="tabular"><strong>{cat.sizeMB} MB</strong></td>
                        <td>
                          <span className={`pill ${cat.risk === 'Seguro' ? 'mint' : 'coral'}`}>
                            {cat.risk}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      <ConfirmModal
        open={confirmOpen}
        title="Confirmar limpieza de espacio"
        message={
          <>
            Se limpiarán <strong>{selected.length} categoría(s)</strong> seleccionadas (aprox.{' '}
            <strong>{selectedSizeMB.toFixed(1)} MB</strong>). Los archivos que estén actualmente en
            uso por el sistema se omitirán de forma segura.
          </>
        }
        confirmLabel="Iniciar limpieza"
        busy={cleaning}
        onConfirm={handleClean}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}
