import React, { useMemo, useState } from 'react';
import { Rocket, Search, RefreshCw, Power } from 'lucide-react';
import { useApiData } from '../hooks/useApiData';
import LoadingSkeleton from '../components/LoadingSkeleton';

export default function StartupManager() {
  const { data, loading, refreshing, error, reload } = useApiData('/api/startup');
  const [query, setQuery] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [notice, setNotice] = useState(null);

  const filtered = useMemo(() => {
    const list = data?.apps || [];
    const q = query.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (a) =>
        a.name.toLowerCase().includes(q) ||
        a.command.toLowerCase().includes(q) ||
        a.scope.toLowerCase().includes(q)
    );
  }, [data, query]);

  const handleToggle = async (app) => {
    setBusyId(app.id);
    setNotice(null);
    try {
      const res = await fetch('/api/startup/toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: app.id }),
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body.message || 'No se pudo cambiar el estado.');
      setNotice({ type: 'success', text: body.message });
      await reload();
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div>
      <div className="page-head">
        <div>
          <h1 className="page-title">Aplicaciones de Inicio</h1>
          <p className="page-subtitle">
            Controla qué programas arrancan automáticamente al iniciar sesión para acelerar el arranque
          </p>
        </div>
        <div className="page-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={reload}
            disabled={loading || refreshing}
          >
            <RefreshCw size={15} className={refreshing ? 'spin-icon' : ''} />
            Actualizar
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

      {loading && <LoadingSkeleton message="Leyendo programas configurados en el arranque..." cards={6} />}

      {!loading && error && (
        <div className="alert-banner error">
          <span>Error: {error}</span>
          <button type="button" className="btn btn-secondary" onClick={reload}>
            Reintentar
          </button>
        </div>
      )}

      {!loading && !error && data && (
        <section className="card">
          <div className="card-head">
            <h2 className="card-title">
              <Rocket size={17} color="var(--primary)" />
              Entradas de Inicio ({data.enabledCount} activas de {data.total})
            </h2>
          </div>

          <div className="table-toolbar">
            <div className="filter-input">
              <Search size={15} color="var(--text-muted)" />
              <input
                type="text"
                placeholder="Buscar aplicación o ruta de inicio..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
          </div>

          <div className="table-scroll">
            <table className="clean-table">
              <thead>
                <tr>
                  <th>Aplicación</th>
                  <th>Ámbito</th>
                  <th>Comando / Ruta</th>
                  <th>Estado</th>
                  <th>Acción</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((app) => (
                  <tr key={app.id}>
                    <td><strong>{app.name}</strong></td>
                    <td>
                      <span className={`pill ${app.canToggle ? 'blue' : ''}`}>{app.scope}</span>
                    </td>
                    <td className="mono" style={{ maxWidth: 360, wordBreak: 'break-all', color: 'var(--text-secondary)' }}>
                      {app.command}
                    </td>
                    <td>
                      <span className={`pill ${app.enabled ? 'mint' : 'coral'}`}>
                        {app.enabled ? 'Habilitado' : 'Deshabilitado'}
                      </span>
                    </td>
                    <td>
                      {app.canToggle ? (
                        <button
                          type="button"
                          className={`btn ${app.enabled ? 'btn-danger-soft' : 'btn-primary'}`}
                          disabled={busyId === app.id}
                          onClick={() => handleToggle(app)}
                          style={{ padding: '6px 12px', fontSize: '0.78rem' }}
                        >
                          <Power size={13} />
                          {busyId === app.id
                            ? 'Aplicando...'
                            : app.enabled
                            ? 'Deshabilitar'
                            : 'Habilitar'}
                        </button>
                      ) : (
                        <span className="pill" title="Requiere permisos de administrador">
                          Nivel Sistema
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                      No se encontraron aplicaciones de inicio.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
