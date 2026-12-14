import React, { useMemo, useState } from 'react';
import { Wrench, DownloadCloud, RefreshCw, Search, ExternalLink, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { useApiData } from '../hooks/useApiData';
import LoadingSkeleton from '../components/LoadingSkeleton';
import ConfirmModal from '../components/ConfirmModal';

export default function DriversManager() {
  const [tab, setTab] = useState('drivers');
  const [query, setQuery] = useState('');
  const [classFilter, setClassFilter] = useState('ALL');
  const [onlyOld, setOnlyOld] = useState(false);
  const [notice, setNotice] = useState(null);
  const [selectedPkg, setSelectedPkg] = useState(null);
  const [upgrading, setUpgrading] = useState(false);

  const drivers = useApiData('/api/drivers');
  const updates = useApiData('/api/drivers/updates');

  const classes = useMemo(() => {
    const set = new Set((drivers.data?.drivers || []).map((d) => d.deviceClass));
    return ['ALL', ...Array.from(set).sort()];
  }, [drivers.data]);

  const filteredDrivers = useMemo(() => {
    const list = drivers.data?.drivers || [];
    const q = query.trim().toLowerCase();
    return list.filter((d) => {
      if (classFilter !== 'ALL' && d.deviceClass !== classFilter) return false;
      if (onlyOld && !d.isOld) return false;
      if (!q) return true;
      return (
        d.deviceName.toLowerCase().includes(q) ||
        d.manufacturer.toLowerCase().includes(q) ||
        d.deviceClass.toLowerCase().includes(q) ||
        d.version.toLowerCase().includes(q)
      );
    });
  }, [drivers.data, query, classFilter, onlyOld]);

  const openSystemTool = async (tool) => {
    setNotice(null);
    try {
      const res = await fetch('/api/drivers/open-tool', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tool }),
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body.message || 'No se pudo abrir la herramienta.');
      setNotice({ type: 'success', text: body.message });
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    }
  };

  const handleConfirmUpgrade = async () => {
    if (!selectedPkg) return;
    setUpgrading(true);
    setNotice(null);
    try {
      const res = await fetch('/api/drivers/upgrade', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: selectedPkg.id }),
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body.message || 'No se pudo actualizar el paquete.');
      setNotice({ type: 'success', text: body.message });
      setSelectedPkg(null);
      await updates.reload();
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
      setSelectedPkg(null);
    } finally {
      setUpgrading(false);
    }
  };

  return (
    <div>
      <div className="page-head">
        <div>
          <h1 className="page-title">Controladores y Actualizaciones</h1>
          <p className="page-subtitle">
            Audita los drivers instalados, detecta versiones antiguas y actualiza tus aplicaciones vía Winget o Windows Update
          </p>
        </div>

        <div className="page-actions">
          <div className="segmented">
            <button
              type="button"
              className={`segmented-btn ${tab === 'drivers' ? 'active' : ''}`}
              onClick={() => setTab('drivers')}
            >
              <Wrench size={14} />
              Drivers ({drivers.data?.total ?? '…'})
            </button>
            <button
              type="button"
              className={`segmented-btn ${tab === 'updates' ? 'active' : ''}`}
              onClick={() => setTab('updates')}
            >
              <DownloadCloud size={14} />
              Actualizaciones ({updates.data?.total ?? '…'})
            </button>
          </div>

          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => (tab === 'drivers' ? drivers.reload() : updates.reload())}
            disabled={drivers.refreshing || updates.refreshing}
          >
            <RefreshCw size={15} className={drivers.refreshing || updates.refreshing ? 'spin-icon' : ''} />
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

      {/* Accesos oficiales de Windows para actualizar drivers con seguridad */}
      <section className="card" style={{ marginBottom: 18 }}>
        <div className="card-head" style={{ marginBottom: 0 }}>
          <div>
            <h2 className="card-title">Actualización Oficial de Controladores</h2>
            <p className="page-subtitle">
              Por seguridad del sistema, los controladores firmados se actualizan a través de los canales oficiales de Windows.
            </p>
          </div>
          <div className="page-actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => openSystemTool('windows_update')}
            >
              <ExternalLink size={14} />
              Windows Update (Drivers)
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => openSystemTool('device_manager')}
            >
              <ExternalLink size={14} />
              Admin. de Dispositivos
            </button>
          </div>
        </div>
      </section>

      {tab === 'drivers' && (
        <>
          {drivers.loading && (
            <LoadingSkeleton message="Consultando controladores firmados del equipo (WMI)..." cards={6} />
          )}

          {!drivers.loading && drivers.error && (
            <div className="alert-banner error">
              <span>Error: {drivers.error}</span>
            </div>
          )}

          {!drivers.loading && !drivers.error && drivers.data && (
            <section className="card">
              <div className="card-head">
                <h2 className="card-title">Inventario de Controladores</h2>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  <span className="pill blue tabular">Total: {drivers.data.total}</span>
                  <span className="pill coral tabular">+3 años: {drivers.data.outdatedCount}</span>
                </div>
              </div>

              <div className="table-toolbar">
                <div className="filter-input">
                  <Search size={15} color="var(--text-muted)" />
                  <input
                    type="text"
                    placeholder="Buscar driver por dispositivo, fabricante o versión..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                </div>
                <select
                  className="select-clean"
                  value={classFilter}
                  onChange={(e) => setClassFilter(e.target.value)}
                >
                  {classes.map((cls) => (
                    <option key={cls} value={cls}>
                      {cls === 'ALL' ? 'Todas las clases' : cls}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  className={`btn ${onlyOld ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setOnlyOld((v) => !v)}
                >
                  Solo antiguos (+3 años)
                </button>
              </div>

              <div className="table-scroll">
                <table className="clean-table">
                  <thead>
                    <tr>
                      <th>Dispositivo</th>
                      <th>Clase</th>
                      <th>Fabricante</th>
                      <th>Versión</th>
                      <th>Fecha</th>
                      <th>Estado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredDrivers.map((d, i) => (
                      <tr key={`${d.deviceName}-${d.version}-${i}`}>
                        <td><strong>{d.deviceName}</strong></td>
                        <td><span className="pill blue">{d.deviceClass}</span></td>
                        <td style={{ color: 'var(--text-secondary)' }}>{d.manufacturer}</td>
                        <td className="mono">{d.version}</td>
                        <td className="tabular">{d.date}</td>
                        <td>
                          {d.isOld ? (
                            <span className="pill coral">
                              <ShieldAlert size={12} style={{ marginRight: 4 }} />
                              Antiguo ({d.ageYears}a)
                            </span>
                          ) : (
                            <span className="pill mint">
                              <CheckCircle2 size={12} style={{ marginRight: 4 }} />
                              Al día
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                    {filteredDrivers.length === 0 && (
                      <tr>
                        <td colSpan={6} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                          No se encontraron controladores con ese filtro.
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

      {tab === 'updates' && (
        <>
          {updates.loading && (
            <LoadingSkeleton message="Buscando actualizaciones disponibles con Winget..." cards={6} />
          )}

          {!updates.loading && !updates.error && updates.data && (
            <section className="card">
              <div className="card-head">
                <h2 className="card-title">
                  Software con Actualizaciones Disponibles ({updates.data.total})
                </h2>
              </div>

              {!updates.data.supported ? (
                <p className="page-subtitle">
                  Winget no está disponible en este equipo. Puedes actualizar desde Windows Update o la tienda oficial.
                </p>
              ) : updates.data.updates.length === 0 ? (
                <p className="page-subtitle">
                  ¡Excelente! No se detectaron actualizaciones pendientes en Winget.
                </p>
              ) : (
                <div className="table-scroll">
                  <table className="clean-table">
                    <thead>
                      <tr>
                        <th>Programa</th>
                        <th>ID de Paquete</th>
                        <th>Versión Actual</th>
                        <th>Nueva Versión</th>
                        <th>Acción</th>
                      </tr>
                    </thead>
                    <tbody>
                      {updates.data.updates.map((u) => (
                        <tr key={u.id}>
                          <td><strong>{u.name}</strong></td>
                          <td className="mono" style={{ color: 'var(--text-secondary)' }}>{u.id}</td>
                          <td className="mono">{u.currentVersion}</td>
                          <td>
                            <span className="pill mint mono">{u.availableVersion}</span>
                          </td>
                          <td>
                            <button
                              type="button"
                              className="btn btn-primary"
                              style={{ padding: '6px 12px', fontSize: '0.78rem' }}
                              onClick={() => setSelectedPkg(u)}
                            >
                              <DownloadCloud size={13} />
                              Actualizar
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}
        </>
      )}

      <ConfirmModal
        open={Boolean(selectedPkg)}
        title="Confirmar actualización con Winget"
        message={
          selectedPkg ? (
            <>
              ¿Deseas actualizar <strong>{selectedPkg.name}</strong> de la versión{' '}
              <code className="mono">{selectedPkg.currentVersion}</code> a{' '}
              <code className="mono">{selectedPkg.availableVersion}</code> usando Winget?
            </>
          ) : null
        }
        confirmLabel="Actualizar ahora"
        busy={upgrading}
        onConfirm={handleConfirmUpgrade}
        onCancel={() => setSelectedPkg(null)}
      />
    </div>
  );
}
