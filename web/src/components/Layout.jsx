import React, { useCallback, useEffect, useMemo, useState } from 'react';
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
  PanelLeftClose,
  PanelLeftOpen,
  Keyboard,
} from 'lucide-react';
import BrandLogo from './BrandLogo';
import CommandPalette from './CommandPalette';
import { useLanguage } from '../i18n/LanguageContext';

function getInitialSidebarCollapsed() {
  try {
    return localStorage.getItem('sysloom-sidebar-collapsed') === '1';
  } catch {
    return false;
  }
}

export default function Layout({ liveConnected, liveLatest, theme, onToggleTheme, children }) {
  const { lang, toggleLang, t } = useLanguage();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [paletteInitialMode, setPaletteInitialMode] = useState('list');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(getInitialSidebarCollapsed);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [appVersion, setAppVersion] = useState('2.6.0');
  const [updateInfo, setUpdateInfo] = useState(null);
  const [updateDismissed, setUpdateDismissed] = useState(false);
  const navigate = useNavigate();

  const toggleSidebar = useCallback(() => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('sysloom-sidebar-collapsed', next ? '1' : '0');
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  useEffect(() => {
    const onKeyDown = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setPaletteInitialMode('list');
        setPaletteOpen((open) => !open);
        return;
      }
      if ((event.ctrlKey || event.metaKey) && !event.shiftKey && !event.altKey && event.key.toLowerCase() === 'b') {
        event.preventDefault();
        toggleSidebar();
        return;
      }
      const tag = event.target?.tagName;
      const isEditable =
        tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || event.target?.isContentEditable;
      if (isEditable) return;
      if (!event.ctrlKey && !event.metaKey && !event.altKey && (event.key === '/' || event.key === '?')) {
        event.preventDefault();
        setPaletteInitialMode(event.key === '?' ? 'shortcuts' : 'list');
        setPaletteOpen(true);
        return;
      }
      if (event.altKey && !event.ctrlKey && !event.metaKey && event.key.toLowerCase() === 't') {
        event.preventDefault();
        onToggleTheme?.();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onToggleTheme, toggleSidebar]);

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

  const openHud = useCallback(() => {
    if (typeof window.sysloomDesktop?.showHud === 'function') {
      window.sysloomDesktop.showHud();
    } else {
      navigate('/hud');
    }
  }, [navigate]);

  const closePalette = useCallback(() => setPaletteOpen(false), []);
  const navigateTo = useCallback((to) => navigate(to), [navigate]);

  const isMac = typeof navigator !== 'undefined' && /mac/i.test(navigator.platform || '');

  return (
    <div className="workspace-shell">
      <div
        className={`sidebar-overlay ${mobileOpen ? 'open' : ''}`}
        onClick={() => setMobileOpen(false)}
      />

      <aside className={`sidebar ${sidebarCollapsed ? 'collapsed' : ''} ${mobileOpen ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <BrandLogo size={32} />
          {!sidebarCollapsed && (
            <div className="sidebar-brand-copy">
              <div className="sidebar-brand-name">SysLoom</div>
              <div className="sidebar-brand-tag">
                {t.layout.brandTag} v{appVersion}
              </div>
            </div>
          )}
          <button
            type="button"
            className="sidebar-collapse-btn"
            onClick={toggleSidebar}
            title={
              lang === 'es'
                ? `${sidebarCollapsed ? 'Expandir' : 'Colapsar'} barra lateral (Ctrl+B)`
                : `${sidebarCollapsed ? 'Expand' : 'Collapse'} sidebar (Ctrl+B)`
            }
            aria-label={
              lang === 'es'
                ? `${sidebarCollapsed ? 'Expandir' : 'Colapsar'} barra lateral`
                : `${sidebarCollapsed ? 'Expand' : 'Collapse'} sidebar`
            }
          >
            {sidebarCollapsed ? <PanelLeftOpen size={15} /> : <PanelLeftClose size={15} />}
          </button>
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
              {!sidebarCollapsed ? (
                <div className="nav-group-label">{group.label}</div>
              ) : (
                <div className="nav-group-divider" aria-hidden="true" />
              )}
              <div className="nav-list">
                {group.items.map(({ to, label, icon: Icon, badge }) => (
                  <NavLink
                    key={to}
                    to={to}
                    end={to === '/'}
                    onClick={() => setMobileOpen(false)}
                    title={sidebarCollapsed ? label : undefined}
                    className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                  >
                    <span className="nav-item-left">
                      <Icon size={16} strokeWidth={1.9} />
                      {!sidebarCollapsed && <span>{label}</span>}
                    </span>
                    {!sidebarCollapsed && badge && <span className="nav-pill-badge">{badge}</span>}
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </nav>

        <div className="sidebar-footer">
          <span className="tabular">{sidebarCollapsed ? `v${appVersion}` : `SysLoom v${appVersion}`}</span>
          {!sidebarCollapsed && <span>MIT OSS</span>}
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

            <button
              type="button"
              className="cmdk-trigger"
              onClick={() => {
                setPaletteInitialMode('list');
                setPaletteOpen(true);
              }}
              aria-label={`${t.layout.searchPlaceholder} (Ctrl+K)`}
              aria-haspopup="dialog"
            >
              <Search size={15} className="cmdk-trigger-icon" />
              <span className="cmdk-trigger-text">{t.layout.searchPlaceholder}</span>
              <span className="cmdk-trigger-keys">
                <kbd className="cmdk-kbd">{isMac ? '⌘' : 'Ctrl'}</kbd>
                <kbd className="cmdk-kbd">K</kbd>
              </span>
            </button>
          </div>

          <div className="topbar-right">
            <div className={`status-chip ${liveConnected ? '' : 'offline'}`}>
              <span className="status-dot" />
              <span>{liveConnected ? t.layout.statusLive : t.layout.statusConnecting}</span>
            </div>

            <button
              type="button"
              className="topbar-hud-btn"
              onClick={openHud}
              title={`${t.layout.nav.miniHud} (Ctrl+Shift+S)`}
              aria-label={`${t.layout.nav.miniHud} (Ctrl+Shift+S)`}
            >
              <AppWindow size={14} />
              <span className="topbar-hud-label">{t.layout.nav.miniHud}</span>
            </button>

            <button
              type="button"
              className="topbar-icon-btn"
              onClick={() => {
                setPaletteInitialMode('shortcuts');
                setPaletteOpen(true);
              }}
              title={lang === 'es' ? 'Atajos de teclado (?)' : 'Keyboard shortcuts (?)'}
              aria-label={lang === 'es' ? 'Atajos de teclado' : 'Keyboard shortcuts'}
            >
              <Keyboard size={14} />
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

      <CommandPalette
        open={paletteOpen}
        initialMode={paletteInitialMode}
        onClose={closePalette}
        lang={lang}
        theme={theme}
        sidebarCollapsed={sidebarCollapsed}
        pages={allItems}
        version={appVersion}
        liveLatest={liveLatest}
        liveConnected={liveConnected}
        onNavigate={navigateTo}
        onToggleTheme={onToggleTheme}
        onToggleSidebar={toggleSidebar}
        onToggleLang={toggleLang}
        onOpenHud={openHud}
      />
    </div>
  );
}
