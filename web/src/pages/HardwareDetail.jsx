import React from 'react';
import { RefreshCw } from 'lucide-react';
import { useApiData } from '../hooks/useApiData';
import LoadingSkeleton from '../components/LoadingSkeleton';

const CONFIGS = {
  placa: {
    endpoint: '/api/placa',
    title: 'Placa Madre',
    subtitle: 'Especificaciones de la placa base y chasis del equipo',
    loadingMsg: 'Leyendo placa madre y chasis...',
  },
  cpu: {
    endpoint: '/api/procesador',
    title: 'Procesador (CPU)',
    subtitle: 'Arquitectura, núcleos físicos/lógicos y frecuencias',
    loadingMsg: 'Inspeccionando procesador...',
  },
  ram: {
    endpoint: '/api/ram',
    title: 'Memoria RAM',
    subtitle: 'Uso actual de memoria y módulos físicos instalados',
    loadingMsg: 'Consultando bancos de memoria RAM...',
  },
  graficos: {
    endpoint: '/api/graficos',
    title: 'Gráficos y Pantallas',
    subtitle: 'Tarjetas gráficas (GPU) y monitores conectados',
    loadingMsg: 'Detectando adaptadores gráficos y monitores...',
  },
  sistema: {
    endpoint: '/api/sistema',
    title: 'Sistema Operativo',
    subtitle: 'Versión, kernel, arquitectura y tiempo de actividad',
    loadingMsg: 'Consultando información del sistema operativo...',
  },
  disco: {
    endpoint: '/api/disco',
    title: 'Almacenamiento y Discos',
    subtitle: 'Unidades físicas (SSD/HDD/NVMe) y particiones montadas',
    loadingMsg: 'Escaneando unidades de disco y particiones...',
  },
  usb: {
    endpoint: '/api/usb',
    title: 'Dispositivos USB',
    subtitle: 'Periféricos y controladores conectados al bus USB',
    loadingMsg: 'Escaneando puertos y dispositivos USB...',
  },
  bios: {
    endpoint: '/api/bios',
    title: 'BIOS / UEFI',
    subtitle: 'Fabricante, versión y fecha de compilación del firmware',
    loadingMsg: 'Leyendo información de BIOS / UEFI...',
  },
  red: {
    endpoint: '/api/red',
    title: 'Interfaces de Red',
    subtitle: 'Adaptadores activos, direcciones IPv4/IPv6 y MAC',
    loadingMsg: 'Consultando adaptadores de red...',
  },
  wifi: {
    endpoint: '/api/wifi',
    title: 'Redes Wi-Fi',
    subtitle: 'Conexión inalámbrica activa y redes detectadas',
    loadingMsg: 'Escaneando redes Wi-Fi cercanas...',
  },
};

function formatLabel(key) {
  return key.replace(/_/g, ' ');
}

function SpecObjectCard({ title, obj }) {
  if (!obj || typeof obj !== 'object') return null;
  return (
    <section className="card">
      {title && (
        <div className="card-head">
          <h2 className="card-title">{title}</h2>
        </div>
      )}
      <div className="spec-grid">
        {Object.entries(obj).map(([key, value]) => {
          const isPercent = key === 'Porcentaje_Uso' && typeof value === 'number';
          return (
            <div key={key} className="spec-cell">
              <div className="spec-cell-label">{formatLabel(key)}</div>
              <div className="spec-cell-val tabular">
                {isPercent ? `${value}%` : String(value ?? 'N/D')}
              </div>
              {isPercent && (
                <div className="bar-track">
                  <div
                    className={`bar-fill ${value > 85 ? 'high' : value > 70 ? 'warn' : ''}`}
                    style={{ width: `${Math.min(value, 100)}%` }}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

function SpecListCards({ title, items, emptyText }) {
  if (!items || items.length === 0) {
    return (
      <section className="card">
        <div className="card-head">
          <h2 className="card-title">{title}</h2>
        </div>
        <p className="page-subtitle">{emptyText || 'No se detectaron elementos en esta categoría.'}</p>
      </section>
    );
  }

  return (
    <>
      {items.map((item, idx) => {
        const firstVal = Object.values(item)[0];
        const cardTitle = `${title} · ${firstVal || `#${idx + 1}`}`;
        return <SpecObjectCard key={idx} title={cardTitle} obj={item} />;
      })}
    </>
  );
}

export default function HardwareDetail({ moduleKey }) {
  const cfg = CONFIGS[moduleKey];
  const { data, loading, refreshing, error, reload } = useApiData(cfg.endpoint);

  return (
    <div>
      <div className="page-head">
        <div>
          <h1 className="page-title">{cfg.title}</h1>
          <p className="page-subtitle">{cfg.subtitle}</p>
        </div>
        <div className="page-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={reload}
            disabled={loading || refreshing}
          >
            <RefreshCw size={15} className={refreshing ? 'spin-icon' : ''} />
            {refreshing ? 'Actualizando...' : 'Actualizar'}
          </button>
        </div>
      </div>

      {loading && <LoadingSkeleton message={cfg.loadingMsg} cards={6} />}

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
          {moduleKey === 'ram' && (
            <>
              <SpecObjectCard title="Resumen de Memoria" obj={data.resumen} />
              <SpecListCards
                title="Módulo Físico"
                items={data.modulos}
                emptyText="No se pudieron leer los módulos físicos."
              />
            </>
          )}

          {moduleKey === 'disco' && (
            <>
              <SpecListCards
                title="Unidad Física"
                items={data.fisicos}
                emptyText="No se detectaron unidades físicas."
              />
              <SpecListCards
                title="Partición / Volumen"
                items={data.particiones}
                emptyText="No se detectaron particiones montadas."
              />
            </>
          )}

          {moduleKey === 'graficos' && (
            <>
              <SpecListCards
                title="Tarjeta Gráfica"
                items={data.controladores}
                emptyText="No se detectaron controladores gráficos."
              />
              <SpecListCards
                title="Monitor"
                items={data.monitores}
                emptyText="No se detectaron monitores conectados."
              />
            </>
          )}

          {moduleKey === 'wifi' && (
            <>
              <SpecListCards
                title="Conexión Wi-Fi Activa"
                items={data.conectadas}
                emptyText="No hay una conexión Wi-Fi activa en este momento."
              />
              <SpecListCards
                title="Red Wi-Fi Detectada"
                items={data.disponibles}
                emptyText="No se detectaron redes Wi-Fi disponibles."
              />
            </>
          )}

          {(moduleKey === 'red' || moduleKey === 'usb') && (
            <SpecListCards
              title={moduleKey === 'red' ? 'Adaptador' : 'Dispositivo USB'}
              items={Array.isArray(data) ? data : []}
              emptyText="No se detectaron dispositivos."
            />
          )}

          {['placa', 'cpu', 'sistema', 'bios'].includes(moduleKey) && (
            <SpecObjectCard title={`Especificaciones de ${cfg.title}`} obj={data} />
          )}
        </div>
      )}
    </div>
  );
}
