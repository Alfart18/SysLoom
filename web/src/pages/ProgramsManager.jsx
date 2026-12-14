import React, { useMemo, useState } from 'react';
import { Package, Terminal, Search, Trash2, RefreshCw } from 'lucide-react';
import { useApiData } from '../hooks/useApiData';
import LoadingSkeleton from '../components/LoadingSkeleton';
import ConfirmModal from '../components/ConfirmModal';

export default function ProgramsManager() {
  const [activeTab, setActiveTab] = useState('installed');
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [selectedApp, setSelectedApp] = useState(null);
  const [uninstalling, setUninstalling] = useState(false);
  const [notice, setNotice] = useState(null);

  const installed = useApiData('/api/programas/installed');
  const runtimes = useApiData('/api/programas/runtimes');

  const filteredApps = useMemo(() => {
    const list = installed.data?.apps || [];
    const q = query.trim().toLowerCase();
    const matched = q
      ? list.filter(
          (a) =>
            a.name.toLowerCase().includes(q) ||
            a.publisher.toLowerCase().includes(q) ||
            a.version.toLowerCase().includes(q)
        )
      : list;

    return matched.slice().sort((a, b) => {
      if (sortBy === 'size') return (b.sizeMB || 0) - (a.sizeMB || 0);
      if (sortBy === 'date') return (b.installDate || '').localeCompare(a.installDate || '');
      return a.name.localeCompare(b.name, 'es');
    });
  }, [installed.data, query, sortBy]);

  const handleConfirmUninstall = async () => {
    if (!selectedApp) return;
    setUninstalling(true);
    setNotice(null);
    try {
      const res = await fetch('/api/programas/uninstall', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: selectedApp.id }),
      });
      const body = await res.json();
      if (!res.ok) {
        throw new Error(body.message || 'No se pudo iniciar el desinstalador.');
      }
      setNotice({ type: 'success', text: body.message });
      setSelectedApp(null);
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
      setSelectedApp(null);
    } finally {
      setUninstalling(false);
    }
  };

  return (
    <div>
      <div className="page-head">
        <div>
          <h1 className="page-title">Gestor de Programas</h1>
          <p className="page-subtitle">
            Revisa aplicaciones instaladas, desinstala lo que no utilizas y audita tus entornos de desarrollo
          </p>
        </div>

        <div className="page-actions">
          <div className="segmented">
            <button
              type="button"
              className={`segmented-btn ${activeTab === 'installed' ? 'active' : ''}`}
              onClick={() => setActiveTab('installed')}
            >
              <Package size={14} />
              Instalados ({installed.data?.total ?? '…'})
            </button>
            <button
              type="button"
              className={`segmented-btn ${activeTab === 'runtimes' ? 'active' : ''}`}
              onClick={() => setActiveTab('runtimes')}
            >
              <Terminal size={14} />
              Entornos Dev
            </button>
          </div>

          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => (activeTab === 'installed' ? installed.reload() : runtimes.reload())}
            disabled={installed.refreshing || runtimes.refreshing}
          >
            <RefreshCw
              size={15}
              className={installed.refreshing || runtimes.refreshing ? 'spin-icon' : ''}
            />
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

      {activeTab === 'installed' && (
        <>
          {installed.loading && (
            <LoadingSkeleton message="Escaneando aplicaciones instaladas en el sistema..." cards={8} />
          )}

          {!installed.loading && installed.error && (
            <div className="alert-banner error">
              <span>Error: {installed.error}</span>
              <button type="button" className="btn btn-secondary" onClick={installed.reload}>
                Reintentar
              </button>
            </div>
          )}

          {!installed.loading && !installed.error && (
            <section className="card">
              <div className="table-toolbar">
                <div className="filter-input">
                  <Search size={15} color="var(--text-muted)" />
                  <input
                    type="text"
                    placeholder="Buscar programa por nombre, fabricante o versión..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                </div>
                <select
                  className="select-clean"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <option value="name">Ordenar: A → Z</option>
                  <option value="size">Ordenar: Mayor tamaño</option>
                  <option value="date">Ordenar: Más recientes</option>
                </select>
              </div>

              <div className="table-scroll">
                <table className="clean-table">
                  <thead>
                    <tr>
                      <th>Aplicación</th>
                      <th>Fabricante</th>
                      <th>Versión</th>
                      <th>Tamaño</th>
                      <th>Instalado</th>
                      <th>Acción</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredApps.map((app) => (
                      <tr key={app.id}>
                        <td>
                          <div style={{ fontWeight: 600 }}>{app.name}</div>
                          <span className="pill" style={{ marginTop: 4 }}>{app.scope}</span>
                        </td>
                        <td style={{ color: 'var(--text-secondary)' }}>{app.publisher}</td>
                        <td className="mono">{app.version}</td>
                        <td className="tabular">{app.sizeMB ? `${app.sizeMB} MB` : 'N/D'}</td>
                        <td className="tabular">{app.installDate}</td>
                        <td>
                          {app.canUninstall ? (
                            <button
                              type="button"
                              className="btn btn-danger-soft"
                              onClick={() => setSelectedApp(app)}
                            >
                              <Trash2 size={14} />
                              Desinstalar
                            </button>
                          ) : (
                            <span className="pill">Sistema</span>
                          )}
                        </td>
                      </tr>
                    ))}
                    {filteredApps.length === 0 && (
                      <tr>
                        <td colSpan={6} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                          No se encontraron programas para "{query}".
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </>
      )}

      {activeTab === 'runtimes' && (
        <>
          {runtimes.loading && (
            <LoadingSkeleton message="Detectando herramientas y runtimes de desarrollo..." cards={8} />
          )}

          {!runtimes.loading && !runtimes.error && Array.isArray(runtimes.data) && (
            <section className="card">
              <div className="card-head">
                <h2 className="card-title">Herramientas y Runtimes de Desarrollo</h2>
              </div>
              <div className="spec-grid">
                {runtimes.data.map((item) => (
                  <div key={item.nombre} className="spec-cell">
                    <div className="spec-cell-label">{item.nombre}</div>
                    <div style={{ marginTop: 4 }}>
                      {item.instalado ? (
                        <span className="pill mint mono">{item.version}</span>
                      ) : (
                        <span className="pill">No instalado</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </>
      )}

      <ConfirmModal
        open={Boolean(selectedApp)}
        title="Confirmar desinstalación"
        message={
          selectedApp ? (
            <>
              ¿Deseas abrir el desinstalador oficial de <strong>{selectedApp.name}</strong> (versión{' '}
              <code className="mono">{selectedApp.version}</code>)?
              <br />
              <br />
              SysLoom iniciará el asistente oficial del programa para que completes o canceles la
              desinstalación con total control.
            </>
          ) : null
        }
        confirmLabel="Abrir desinstalador"
        busy={uninstalling}
        onConfirm={handleConfirmUninstall}
        onCancel={() => setSelectedApp(null)}
      />
    </div>
  );
}
