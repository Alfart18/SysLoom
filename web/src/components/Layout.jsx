import React, { useMemo, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Activity,
  Cpu,
  MemoryStick,
  HardDrive,
  CircuitBoard,
  Monitor,
  ShieldCheck,
  Usb,
  Laptop,
  Network,
  Wifi,
  Package,
  HeartPulse,
  Wrench,
  Rocket,
  Sparkles,
  Search,
  Sun,
  Moon,
  Menu,
  X,
} from 'lucide-react';
import BrandLogo from './BrandLogo';

const NAV_GROUPS = [
  {
    label: 'General',
    items: [
      { to: '/', label: 'Dashboard', icon: LayoutDashboard, keywords: 'inicio resumen panel' },
      { to: '/procesos', label: 'Procesos y Puertos', icon: Activity, badge: 'Live', keywords: 'procesos rendimiento detener reiniciar puertos' },
      { to: '/salud', label: 'Salud y Snapshots', icon: HeartPulse, keywords: 'salud health score alertas pdf comparativa' },
    ],
  },
  {
    label: 'Mantenimiento',
    items: [
      { to: '/programas', label: 'Programas', icon: Package, keywords: 'apps software desinstalar runtimes' },
      { to: '/controladores', label: 'Controladores', icon: Wrench, keywords: 'drivers actualizaciones winget windows update' },
      { to: '/inicio', label: 'Apps de Inicio', icon: Rocket, keywords: 'startup arranque encender windows' },
      { to: '/limpiador', label: 'Limpiador Seguro', icon: Sparkles, keywords: 'limpiar temp cache papelera espacio' },
    ],
  },
  {
    label: 'Hardware',
    items: [
      { to: '/cpu', label: 'Procesador', icon: Cpu, keywords: 'cpu nucleos intel amd' },
      { to: '/ram', label: 'Memoria RAM', icon: MemoryStick, keywords: 'memoria ddr modulos' },
      { to: '/disco', label: 'Almacenamiento', icon: HardDrive, keywords: 'disco ssd hdd nvme particiones' },
      { to: '/placa', label: 'Placa Madre', icon: CircuitBoard, keywords: 'motherboard baseboard chasis' },
      { to: '/graficos', label: 'Gráficos', icon: Monitor, keywords: 'gpu tarjeta video pantalla monitor' },
      { to: '/bios', label: 'BIOS / UEFI', icon: ShieldCheck, keywords: 'firmware placa' },
      { to: '/usb', label: 'Dispositivos USB', icon: Usb, keywords: 'puertos perifericos' },
    ],
  },
  {
    label: 'Sistema y Red',
    items: [
      { to: '/sistema', label: 'Sistema Operativo', icon: Laptop, keywords: 'windows linux macos kernel host' },
      { to: '/red', label: 'Interfaces de Red', icon: Network, keywords: 'ip mac ethernet adaptadores' },
      { to: '/wifi', label: 'Wi-Fi', icon: Wifi, keywords: 'inalambrica ssid señal' },
    ],
  },
];

const ALL_ITEMS = NAV_GROUPS.flatMap((g) => g.items.map((item) => ({ ...item, group: g.label })));

export default function Layout({ liveConnected, theme, onToggleTheme, children }) {
  const [search, setSearch] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const matches = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return [];
    return ALL_ITEMS.filter(
      (i) => i.label.toLowerCase().includes(q) || i.keywords.includes(q) || i.group.toLowerCase().includes(q)
    ).slice(0, 6);
  }, [search]);

  const handleSelectResult = (to) => {
    setSearch('');
    setSearchOpen(false);
    navigate(to);
  };

  return (
    <div className="workspace-shell">
      <div
        className={`sidebar-overlay ${mobileOpen ? 'open' : ''}`}
        onClick={() => setMobileOpen(false)}
      />

      <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <BrandLogo size={34} />
          <div>
            <div className="sidebar-brand-name">SysLoom</div>
            <div className="sidebar-brand-tag">System Suite v2.1</div>
          </div>
          {mobileOpen && (
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              style={{
                marginLeft: 'auto',
                background: 'transparent',
                border: 'none',
                color: '#fff',
                cursor: 'pointer',
              }}
              aria-label="Cerrar menú"
            >
              <X size={20} />
            </button>
          )}
        </div>

        <nav aria-label="Navegación principal">
          {NAV_GROUPS.map((group) => (
            <div key={group.label} className="nav-group">
              <div className="nav-group-label">{group.label}</div>
              <div className="nav-list">
                {group.items.map(({ to, label, icon: Icon, badge }) => (
                  <NavLink
                    key={to}
                    to={to}
                    end={to === '/'}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                  >
                    <span className="nav-item-left">
                      <Icon size={17} strokeWidth={2} />
                      <span>{label}</span>
                    </span>
                    {badge && <span className="nav-pill-badge">{badge}</span>}
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </nav>

        <div className="sidebar-footer">
          <span>SysLoom v2.1</span>
          <span>MIT OSS</span>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setMobileOpen(true)}
              aria-label="Abrir menú"
            >
              <Menu size={19} />
            </button>

            <div className="global-search">
              <div className="global-search-input-wrap">
                <Search size={16} color="var(--text-muted)" />
                <input
                  type="text"
                  placeholder="Buscar módulo (Drivers, Puertos, Limpiador, CPU...)"
                  value={search}
                  onFocus={() => setSearchOpen(true)}
                  onBlur={() => setTimeout(() => setSearchOpen(false), 160)}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setSearchOpen(true);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && matches.length > 0) {
                      handleSelectResult(matches[0].to);
                    }
                  }}
                />
              </div>

              {searchOpen && matches.length > 0 && (
                <div className="search-dropdown">
                  {matches.map((item) => (
                    <button
                      key={item.to}
                      type="button"
                      className="search-result-item"
                      onMouseDown={() => handleSelectResult(item.to)}
                    >
                      <span>{item.label}</span>
                      <span className="search-result-sub">{item.group}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="topbar-right">
            <div className={`status-chip ${liveConnected ? '' : 'offline'}`}>
              <span className="status-dot" />
              <span>{liveConnected ? 'En vivo' : 'Conectando'}</span>
            </div>

            <button
              type="button"
              className="theme-toggle"
              onClick={onToggleTheme}
              title={theme === 'light' ? 'Cambiar a modo oscuro' : 'Cambiar a modo claro'}
              aria-label="Cambiar tema claro u oscuro"
            >
              <span className={`theme-option ${theme === 'light' ? 'active' : ''}`}>
                <Sun size={15} />
              </span>
              <span className={`theme-option ${theme === 'dark' ? 'active' : ''}`}>
                <Moon size={15} />
              </span>
            </button>
          </div>
        </header>

        <main className="content-wrap">{children}</main>
      </div>
    </div>
  );
}
