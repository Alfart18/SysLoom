import React, { useMemo, useState } from 'react';
import {
  Cpu,
  MemoryStick,
  ArrowDownUp,
  Search,
  Square,
  RotateCw,
  Plug,
  Activity,
  RefreshCw,
} from 'lucide-react';
import LiveChart from '../components/LiveChart';
import LoadingSkeleton from '../components/LoadingSkeleton';
import ConfirmModal from '../components/ConfirmModal';
import { useApiData } from '../hooks/useApiData';

export default function LiveMonitor({ live }) {
  const { latest, history } = live;
  const [activeTab, setActiveTab] = useState('processes');
  const [query, setQuery] = useState('');
  const [portQuery, setPortQuery] = useState('');
  const [onlyListen, setOnlyListen] = useState(true);
  const [sortBy, setSortBy] = useState('cpu');
  const [pendingAction, setPendingAction] = useState(null); // { type: 'kill'|'restart', pid, name }
  const [actionBusy, setActionBusy] = useState(false);
  const [notice, setNotice] = useState(null);

  const portsData = useApiData('/api/puertos');

  const filteredProcesses = useMemo(() => {
    const list = latest?.processes?.top || [];
    const q = query.trim().toLowerCase();
    const filtered = q
      ? list.filter((p) => p.nombre.toLowerCase().includes(q) || String(p.pid).includes(q))
      : list;

    return filtered.slice().sort((a, b) => {
      if (sortBy === 'mem') return b.memMB - a.memMB;
      if (sortBy === 'name') return a.nombre.localeCompare(b.nombre);
      return b.cpu - a.cpu;
    });
  }, [latest, query, sortBy]);

  const filteredPorts = useMemo(() => {
    const list = portsData.data?.ports || [];
    const q = portQuery.trim().toLowerCase();
    return list.filter((p) => {
      if (onlyListen && p.state !== 'LISTEN') return false;
      if (!q) return true;
      return (
        String(p.localPort).includes(q) ||
        p.processName.toLowerCase().includes(q) ||
        String(p.pid).includes(q) ||
        p.localAddress.toLowerCase().includes(q)
      );
    });
  }, [portsData.data, portQuery, onlyListen]);

  const handleConfirmAction = async () => {
    if (!pendingAction) return;
    setActionBusy(true);
    setNotice(null);
    try {
      const endpoint =
        pendingAction.type === 'restart' ? '/api/procesos/restart' : '/api/procesos/kill';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pid: pendingAction.pid }),
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body.message || 'No se pudo completar la acción.');
      setNotice({ type: 'success', text: body.message });
      setPendingAction(null);
      if (activeTab === 'ports') {
        setTimeout(() => portsData.reload(), 600);
      }
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
      setPendingAction(null);
    } finally {
      setActionBusy(false);
    }
  };

  return (
    <div>
      <div className="page-head">
        <div>
          <h1 className="page-title">Monitor en Vivo, Procesos y Puertos</h1>
          <p className="page-subtitle">
            Controla procesos activos (detener / reiniciar) y audita puertos abiertos en tiempo real
          </p>
        </div>

        <div className="page-actions">
          <div className="segmented">
            <button
              type="button"
              className={`segmented-btn ${activeTab === 'processes' ? 'active' : ''}`}
              onClick={() => setActiveTab('processes')}
            >
              <Activity size={14} />
              Procesos
            </button>
            <button
              type="button"
              className={`segmented-btn ${activeTab === 'ports' ? 'active' : ''}`}
              onClick={() => setActiveTab('ports')}
            >
              <Plug size={14} />
              Puertos ({portsData.data?.listening ?? '…'})
            </button>
          </div>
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

      {!latest ? (
        <LoadingSkeleton message="Conectando al flujo de telemetría en vivo..." cards={6} />
      ) : (
        <div className="stack-cards">
          <section className="kpi-grid" style={{ marginBottom: 0 }}>
            <div className="card kpi-card">
              <div className="kpi-top">
                <div>
                  <div className="kpi-label">CPU Total</div>
                  <div className="kpi-value tabular">{latest.cpu.total}%</div>
                </div>
                <div className="kpi-icon-pill blue">
                  <Cpu size={19} />
                </div>
              </div>
              <LiveChart data={history.cpu} maxValue={100} color="var(--chart-primary)" height={60} />
              <div className="kpi-meta tabular">
                Usuario {latest.cpu.user}% · Sistema {latest.cpu.system}%
              </div>
            </div>

            <div className="card kpi-card">
              <div className="kpi-top">
                <div>
                  <div className="kpi-label">RAM Activa</div>
                  <div className="kpi-value tabular">{latest.memory.percent}%</div>
                </div>
                <div className="kpi-icon-pill mint">
                  <MemoryStick size={19} />
                </div>
              </div>
              <LiveChart data={history.memory} maxValue={100} color="var(--chart-secondary)" height={60} />
              <div className="kpi-meta tabular">
                {latest.memory.usedGB} GB de {latest.memory.totalGB} GB
              </div>
            </div>

            <div className="card kpi-card">
              <div className="kpi-top">
                <div>
                  <div className="kpi-label">Red en Vivo</div>
                  <div className="kpi-value tabular">{latest.network.rxKBps} KB/s</div>
                </div>
                <div className="kpi-icon-pill violet">
                  <ArrowDownUp size={19} />
                </div>
              </div>
              <LiveChart data={history.netRx} maxValue={100} color="var(--chart-tertiary)" height={60} />
              <div className="kpi-meta tabular">
                Bajada {latest.network.rxKBps} KB/s · Subida {latest.network.txKBps} KB/s
              </div>
            </div>
          </section>

          {activeTab === 'processes' && (
            <>
              <section className="card">
                <div className="card-head">
                  <h2 className="card-title">
                    Carga por Hilo / Núcleo ({latest.cpu.cores.length})
                  </h2>
                </div>
                <div className="core-grid">
                  {latest.cpu.cores.map((pct, idx) => (
                    <div key={idx} className="core-tile">
                      <div className="core-tile-head tabular">
                        <span>Hilo {idx + 1}</span>
                        <span>{pct}%</span>
                      </div>
                      <div className="bar-track">
                        <div
                          className={`bar-fill ${pct > 85 ? 'high' : pct > 65 ? 'warn' : ''}`}
                          style={{ width: `${Math.min(pct, 100)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section className="card">
                <div className="card-head">
                  <h2 className="card-title">Procesos Activos</h2>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    <span className="pill blue tabular">Total: {latest.processes.total}</span>
                    <span className="pill mint tabular">Activos: {latest.processes.running}</span>
                    <span className="pill tabular">En espera: {latest.processes.sleeping}</span>
                  </div>
                </div>

                <div className="table-toolbar">
                  <div className="filter-input">
                    <Search size={15} color="var(--text-muted)" />
                    <input
                      type="text"
                      placeholder="Filtrar proceso por nombre o PID..."
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                    />
                  </div>
                  <select
                    className="select-clean"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                  >
                    <option value="cpu">Ordenar por CPU (%)</option>
                    <option value="mem">Ordenar por Memoria (MB)</option>
                    <option value="name">Ordenar por Nombre</option>
                  </select>
                </div>

                <div className="table-scroll">
                  <table className="clean-table">
                    <thead>
                      <tr>
                        <th>PID</th>
                        <th>Proceso</th>
                        <th>CPU %</th>
                        <th>Memoria</th>
                        <th>Estado</th>
                        <th>Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredProcesses.map((p) => (
                        <tr key={`${p.pid}-${p.nombre}`}>
                          <td className="mono tabular">{p.pid}</td>
                          <td><strong>{p.nombre}</strong></td>
                          <td className="tabular">{p.cpu}%</td>
                          <td className="tabular">{p.memMB} MB ({p.mem}%)</td>
                          <td><span className="pill blue">{p.estado}</span></td>
                          <td>
                            <div style={{ display: 'flex', gap: 6 }}>
                              <button
                                type="button"
                                className="btn btn-secondary"
                                style={{ padding: '5px 9px', fontSize: '0.76rem' }}
                                title="Reiniciar proceso"
                                onClick={() =>
                                  setPendingAction({ type: 'restart', pid: p.pid, name: p.nombre })
                                }
                              >
                                <RotateCw size={13} />
                                Reiniciar
                              </button>
                              <button
                                type="button"
                                className="btn btn-danger-soft"
                                title="Detener proceso"
                                onClick={() =>
                                  setPendingAction({ type: 'kill', pid: p.pid, name: p.nombre })
                                }
                              >
                                <Square size={12} />
                                Detener
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                      {filteredProcesses.length === 0 && (
                        <tr>
                          <td colSpan={6} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                            No se encontraron procesos para "{query}".
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          )}

          {activeTab === 'ports' && (
            <section className="card">
              <div className="card-head">
                <h2 className="card-title">
                  Puertos de Red ({portsData.data?.listening ?? 0} en escucha · {portsData.data?.total ?? 0} totales)
                </h2>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={portsData.reload}
                  disabled={portsData.refreshing}
                >
                  <RefreshCw size={14} className={portsData.refreshing ? 'spin-icon' : ''} />
                  Actualizar puertos
                </button>
              </div>

              <div className="table-toolbar">
                <div className="filter-input">
                  <Search size={15} color="var(--text-muted)" />
                  <input
                    type="text"
                    placeholder="Buscar por puerto (ej. 3000, 5432), proceso o PID..."
                    value={portQuery}
                    onChange={(e) => setPortQuery(e.target.value)}
                  />
                </div>
                <button
                  type="button"
                  className={`btn ${onlyListen ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setOnlyListen((v) => !v)}
                >
                  {onlyListen ? 'Mostrando solo LISTEN' : 'Mostrando todos'}
                </button>
              </div>

              {portsData.loading ? (
                <LoadingSkeleton message="Escaneando puertos abiertos y conexiones..." cards={4} />
              ) : (
                <div className="table-scroll">
                  <table className="clean-table">
                    <thead>
                      <tr>
                        <th>Puerto</th>
                        <th>Proto</th>
                        <th>Dirección Local</th>
                        <th>Estado</th>
                        <th>PID</th>
                        <th>Proceso</th>
                        <th>Acción</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredPorts.map((p, idx) => (
                        <tr key={`${p.protocol}-${p.localAddress}-${p.localPort}-${p.pid}-${idx}`}>
                          <td className="mono tabular"><strong>:{p.localPort}</strong></td>
                          <td><span className="pill">{p.protocol}</span></td>
                          <td className="mono">{p.localAddress}</td>
                          <td>
                            <span className={`pill ${p.state === 'LISTEN' ? 'mint' : 'blue'}`}>
                              {p.state}
                            </span>
                          </td>
                          <td className="mono tabular">{p.pid || '—'}</td>
                          <td><strong>{p.processName}</strong></td>
                          <td>
                            {p.canKill ? (
                              <button
                                type="button"
                                className="btn btn-danger-soft"
                                onClick={() =>
                                  setPendingAction({
                                    type: 'kill',
                                    pid: p.pid,
                                    name: `${p.processName} (puerto :${p.localPort})`,
                                  })
                                }
                              >
                                <Square size={12} />
                                Liberar
                              </button>
                            ) : (
                              <span className="pill">Protegido</span>
                            )}
                          </td>
                        </tr>
                      ))}
                      {filteredPorts.length === 0 && (
                        <tr>
                          <td colSpan={7} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                            No se encontraron puertos con ese filtro.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}
        </div>
      )}

      <ConfirmModal
        open={Boolean(pendingAction)}
        title={pendingAction?.type === 'restart' ? 'Reiniciar proceso' : 'Detener proceso'}
        message={
          pendingAction ? (
            <>
              ¿Confirmas que deseas{' '}
              <strong>{pendingAction.type === 'restart' ? 'reiniciar' : 'detener'}</strong> el
              proceso <strong>{pendingAction.name}</strong> (PID{' '}
              <code className="mono">{pendingAction.pid}</code>)?
              <br />
              <br />
              Asegúrate de haber guardado cualquier trabajo abierto en esa aplicación antes de continuar.
            </>
          ) : null
        }
        confirmLabel={pendingAction?.type === 'restart' ? 'Sí, reiniciar' : 'Sí, detener'}
        busy={actionBusy}
        onConfirm={handleConfirmAction}
        onCancel={() => setPendingAction(null)}
      />
    </div>
  );
}
