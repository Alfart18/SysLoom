import React, { useEffect, useMemo, useRef, useState } from 'react';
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
  Stethoscope,
  Shield,
  AppWindow,
  Wrench,
  Rocket,
  Sparkles,
  Search,
  Sun,
  Moon,
  Menu,
  X,
  ArrowUpRight,
  Download,
} from 'lucide-react';
import BrandLogo from './BrandLogo';
import { useLanguage } from '../i18n/LanguageContext';

export default function Layout({ liveConnected, theme, onToggleTheme, children }) {
  const { lang, toggleLang, t } = useLanguage();
  const [search, setSearch] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [appVersion, setAppVersion] = useState('2.5.1');
  const [updateInfo, setUpdateInfo] = useState(null);
  const [updateDismissed, setUpdateDismissed] = useState(false);
  const searchInputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const onKeyDown = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        searchInputRef.current?.focus();
        setSearchOpen(true);
        return;
      }
      const tag = event.target?.tagName;
      const isEditable =
        tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || event.target?.isContentEditable;
      if (!isEditable && event.altKey && !event.ctrlKey && !event.metaKey && event.key.toLowerCase() === 't') {
        event.preventDefault();
        onToggleTheme?.();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onToggleTheme]);

  useEffect(() => {
    let active = true;

    fetch('/api/health')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active && data?.version) {
          setAppVersion(String(data.version).replace(/^v/i, ''));
        }
      })
      .catch(() => {});

    fetch('/api/update-check')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active && data?.hasUpdate) {
          setUpdateInfo(data);
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  const navGroups = useMemo(
    () => [
      {
        key: 'general',
        label: t.layout.groups.general,
        items: [
          {
            to: '/',
            label: t.layout.nav.dashboard,
            icon: LayoutDashboard,
            keywords: 'inicio resumen panel overview dashboard home',
          },
          {
            to: '/procesos',
            label: t.layout.nav.processes,
            icon: Activity,
            badge: t.layout.nav.liveBadge,
            keywords: 'procesos rendimiento detener reiniciar puertos processes ports kill live',
          },
          {
            to: '/salud',
            label: t.layout.nav.health,
            icon: HeartPulse,
            keywords: 'salud health score alertas pdf comparativa snapshots',
          },
        ],
      },
      {
        key: 'maintenance',
        label: t.layout.groups.maintenance,
        items: [
          {
            to: '/doctor',
            label: t.layout.nav.doctor,
            icon: Stethoscope,
            keywords: 'doctor optimizar checkup auditoria mantenimiento seguro optimize health',
          },
          {
            to: '/seguridad',
            label: t.layout.nav.security,
            icon: Shield,
            keywords: 'seguridad security defender antivirus sha256 virustotal firewall',
          },
          {
            to: '/programas',
            label: t.layout.nav.programs,
            icon: Package,
            keywords: 'apps software desinstalar runtimes programs uninstall',
          },
          {
            to: '/controladores',
            label: t.layout.nav.drivers,
            icon: Wrench,
            keywords: 'drivers controladores actualizaciones winget windows update',
          },
          {
            to: '/inicio',
            label: t.layout.nav.startup,
            icon: Rocket,
            keywords: 'startup arranque inicio boot windows apps',
          },
          {
            to: '/limpiador',
            label: t.layout.nav.cleaner,
            icon: Sparkles,
            keywords: 'limpiar temp cache papelera espacio cleaner storage large files archivos grandes',
          },
        ],
      },
      {
        key: 'hardware',
        label: t.layout.groups.hardware,
        items: [
          {
            to: '/cpu',
            label: t.layout.nav.cpu,
            icon: Cpu,
            keywords: 'cpu procesador processor nucleos cores intel amd',
          },
          {
            to: '/ram',
            label: t.layout.nav.ram,
            icon: MemoryStick,
            keywords: 'memoria ram memory ddr modulos dimm',
          },
          {
            to: '/disco',
            label: t.layout.nav.disk,
            icon: HardDrive,
            keywords: 'disco almacenamiento storage ssd hdd nvme particiones partitions',
          },
          {
            to: '/placa',
            label: t.layout.nav.motherboard,
            icon: CircuitBoard,
            keywords: 'placa madre motherboard baseboard chasis chassis',
          },
          {
            to: '/graficos',
            label: t.layout.nav.graphics,
            icon: Monitor,
            keywords: 'gpu tarjeta video graficos graphics pantalla monitor display',
          },
          {
            to: '/bios',
            label: t.layout.nav.bios,
            icon: ShieldCheck,
            keywords: 'bios uefi firmware placa',
          },
          {
            to: '/usb',
            label: t.layout.nav.usb,
            icon: Usb,
            keywords: 'usb puertos perifericos devices peripherals',
          },
        ],
      },
      {
        key: 'systemNetwork',
        label: t.layout.groups.systemNetwork,
        items: [
          {
            to: '/sistema',
            label: t.layout.nav.os,
            icon: Laptop,
            keywords: 'sistema operativo operating system windows linux macos kernel host',
          },
          {
            to: '/red',
            label: t.layout.nav.network,
            icon: Network,
            keywords: 'red network ip mac ethernet adaptadores interfaces',
          },
          {
            to: '/wifi',
            label: t.layout.nav.wifi,
            icon: Wifi,
            keywords: 'wifi inalambrica wireless ssid señal signal',
          },
        ],
      },
    ],
    [t]
  );

  const allItems = useMemo(
    () => navGroups.flatMap((g) => g.items.map((item) => ({ ...item, group: g.label }))),
    [navGroups]
  );

  const matches = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return [];
    return allItems
      .filter(
        (i) =>
          i.label.toLowerCase().includes(q) ||
          i.keywords.includes(q) ||
          i.group.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [allItems, search]);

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
          <BrandLogo size={32} />
          <div>
            <div className="sidebar-brand-name">SysLoom</div>
            <div className="sidebar-brand-tag">
              {t.layout.brandTag} v{appVersion}
            </div>
          </div>
          {mobileOpen && (
            <button
              type="button"
              className="sidebar-close-btn"
              onClick={() => setMobileOpen(false)}
              aria-label={t.layout.closeMenu}
            >
              <X size={16} />
            </button>
          )}
        </div>

        <nav aria-label={t.layout.navAria}>
          {navGroups.map((group) => (
            <div key={group.key} className="nav-group">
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
                      <Icon size={16} strokeWidth={1.9} />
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
          <span className="tabular">SysLoom v{appVersion}</span>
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
              aria-label={t.layout.openMenu}
            >
              <Menu size={18} />
            </button>

            <div className="global-search">
              <div className="global-search-input-wrap">
                <Search size={15} color="var(--text-muted)" />
                <input
                  ref={searchInputRef}
                  type="text"
                  placeholder={`${t.layout.searchPlaceholder} (Ctrl+K)`}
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
                    } else if (e.key === 'Escape') {
                      setSearchOpen(false);
                      e.currentTarget.blur();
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
              <span>{liveConnected ? t.layout.statusLive : t.layout.statusConnecting}</span>
            </div>

            <button
              type="button"
              className="topbar-hud-btn"
              onClick={() => {
                if (typeof window.sysloomDesktop?.showHud === 'function') {
                  window.sysloomDesktop.showHud();
                } else {
                  navigate('/hud');
                }
              }}
              title={`${t.layout.nav.miniHud} (Ctrl+Shift+S)`}
              aria-label={`${t.layout.nav.miniHud} (Ctrl+Shift+S)`}
            >
              <AppWindow size={14} />
              <span className="topbar-hud-label">{t.layout.nav.miniHud}</span>
            </button>

            <button
              type="button"
              className="lang-toggle"
              onClick={toggleLang}
              title={t.layout.langToggleTitle}
              aria-label={t.layout.langToggleAria}
            >
              <span className={`lang-option ${lang === 'es' ? 'active' : ''}`}>ES</span>
              <span className={`lang-option ${lang === 'en' ? 'active' : ''}`}>EN</span>
            </button>

            <button
              type="button"
              className="theme-toggle"
              onClick={onToggleTheme}
              title={`${theme === 'light' ? t.layout.themeToDark : t.layout.themeToLight} (Alt+T)`}
              aria-label={t.layout.themeAria}
            >
              <span className={`theme-option ${theme === 'light' ? 'active' : ''}`}>
                <Sun size={14} />
              </span>
              <span className={`theme-option ${theme === 'dark' ? 'active' : ''}`}>
                <Moon size={14} />
              </span>
            </button>
          </div>
        </header>

        <main className="content-wrap main-content">
          {updateInfo?.hasUpdate && !updateDismissed && (
            <div className="update-banner" role="status">
              <div className="update-banner-left">
                <Download size={15} color="var(--primary)" />
                <span>
                  {t.layout.updateAvailable}{' '}
                  <strong className="mono">
                    v{String(updateInfo.latestVersion || '').replace(/^v/i, '')}
                  </strong>
                  {updateInfo.currentVersion && (
                    <span style={{ color: 'var(--text-muted)', marginLeft: 6 }}>
                      ({t.layout.updateCurrent}: v{updateInfo.currentVersion})
                    </span>
                  )}
                </span>
              </div>
              <div className="update-banner-actions">
                <a
                  href={updateInfo.releaseUrl || 'https://github.com/Alfart18/SysLoom/releases'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-secondary"
                  style={{ padding: '4px 10px', fontSize: '0.76rem' }}
                >
                  {t.layout.updateAction}
                  <ArrowUpRight size={13} />
                </a>
                <button
                  type="button"
                  className="update-dismiss-btn"
                  onClick={() => setUpdateDismissed(true)}
                  aria-label={t.layout.updateDismiss}
                  title={t.layout.updateDismiss}
                >
                  <X size={15} />
                </button>
              </div>
            </div>
          )}

          {children}
        </main>
      </div>
    </div>
  );
}
