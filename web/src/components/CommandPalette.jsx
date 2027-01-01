import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Search,
  Sun,
  Moon,
  Languages,
  AppWindow,
  Copy,
  FileText,
  FileDown,
  RefreshCw,
  Github,
  ShieldCheck,
  Keyboard,
  Clock,
  ArrowLeft,
  CornerDownLeft,
  ArrowUp,
  ArrowDown,
  Stethoscope,
  PanelLeft,
} from 'lucide-react';

const RECENT_KEY = 'sysloom-cmdk-recent';
const RECENT_LIMIT = 5;
const REPO_URL = 'https://github.com/Alfart18/SysLoom';

const COPY = {
  es: {
    placeholder: 'Busca un módulo o ejecuta un comando…',
    shortcutsPlaceholder: 'Atajos de teclado',
    groupRecent: 'Recientes',
    groupActions: 'Acciones',
    groupNavigation: 'Navegación',
    groupResults: 'Resultados',
    kindAction: 'Acción',
    kindPage: 'Ir a',
    empty: 'Sin coincidencias. Prueba con “tema”, “pdf”, “ram” o “seguridad”.',
    footerNavigate: 'navegar',
    footerSelect: 'ejecutar',
    footerClose: 'cerrar',
    footerBack: 'volver',
    actThemeDark: 'Cambiar a modo oscuro',
    actThemeLight: 'Cambiar a modo claro',
    actSidebarCollapse: 'Colapsar barra lateral (modo compacto)',
    actSidebarExpand: 'Expandir barra lateral',
    actLang: 'Switch to English',
    actHud: 'Abrir Mini-HUD flotante',
    actSpec: 'Copiar ficha técnica (Markdown)',
    actPdf: 'Exportar reporte PDF',
    actCsv: 'Descargar reporte CSV',
    actJson: 'Descargar reporte JSON',
    actDoctor: 'Ejecutar PC Doctor',
    actDefender: 'Abrir Seguridad de Windows',
    actUpdate: 'Buscar actualizaciones',
    actRepo: 'Abrir repositorio en GitHub',
    actShortcuts: 'Ver atajos de teclado',
    toastCopied: 'Ficha técnica copiada al portapapeles',
    toastCopyErr: 'No se pudo copiar la ficha técnica',
    toastChecking: 'Consultando GitHub Releases…',
    toastUpToDate: (v) => `Estás al día (v${v})`,
    toastNewVersion: (v) => `Nueva versión disponible: v${v}`,
    toastOffline: 'Sin conexión para verificar actualizaciones',
    toastDefender: 'Abriendo Seguridad de Windows…',
    toastDefenderErr: 'Disponible solo en Windows',
    toastDownload: 'Generando reporte…',
    shortcuts: [
      { keys: ['Ctrl', 'K'], label: 'Abrir / cerrar paleta de comandos' },
      { keys: ['/'], label: 'Abrir paleta (fuera de campos de texto)' },
      { keys: ['?'], label: 'Abrir panel de atajos de teclado' },
      { keys: ['Ctrl', 'B'], label: 'Colapsar / expandir barra lateral' },
      { keys: ['Alt', 'T'], label: 'Alternar modo claro / oscuro' },
      { keys: ['Ctrl', 'Shift', 'S'], label: 'Mostrar Mini-HUD (app de escritorio)' },
      { keys: ['↑', '↓'], label: 'Moverse entre resultados' },
      { keys: ['Enter'], label: 'Ejecutar comando seleccionado' },
      { keys: ['Esc'], label: 'Cerrar diálogos, paleta y Mini-HUD' },
    ],
  },
  en: {
    placeholder: 'Search a module or run a command…',
    shortcutsPlaceholder: 'Keyboard shortcuts',
    groupRecent: 'Recent',
    groupActions: 'Actions',
    groupNavigation: 'Navigation',
    groupResults: 'Results',
    kindAction: 'Action',
    kindPage: 'Go to',
    empty: 'No matches. Try “theme”, “pdf”, “ram” or “security”.',
    footerNavigate: 'navigate',
    footerSelect: 'run',
    footerClose: 'close',
    footerBack: 'back',
    actThemeDark: 'Switch to dark mode',
    actThemeLight: 'Switch to light mode',
    actSidebarCollapse: 'Collapse sidebar (compact rail)',
    actSidebarExpand: 'Expand sidebar',
    actLang: 'Cambiar a Español',
    actHud: 'Open floating Mini-HUD',
    actSpec: 'Copy spec card (Markdown)',
    actPdf: 'Export PDF report',
    actCsv: 'Download CSV report',
    actJson: 'Download JSON report',
    actDoctor: 'Run PC Doctor',
    actDefender: 'Open Windows Security',
    actUpdate: 'Check for updates',
    actRepo: 'Open GitHub repository',
    actShortcuts: 'Show keyboard shortcuts',
    toastCopied: 'Spec card copied to clipboard',
    toastCopyErr: 'Could not copy the spec card',
    toastChecking: 'Checking GitHub Releases…',
    toastUpToDate: (v) => `You are up to date (v${v})`,
    toastNewVersion: (v) => `New version available: v${v}`,
    toastOffline: 'Offline — could not check for updates',
    toastDefender: 'Opening Windows Security…',
    toastDefenderErr: 'Available on Windows only',
    toastDownload: 'Generating report…',
    shortcuts: [
      { keys: ['Ctrl', 'K'], label: 'Open / close command palette' },
      { keys: ['/'], label: 'Open palette (outside text fields)' },
      { keys: ['?'], label: 'Open keyboard shortcuts sheet' },
      { keys: ['Ctrl', 'B'], label: 'Collapse / expand sidebar' },
      { keys: ['Alt', 'T'], label: 'Toggle light / dark mode' },
      { keys: ['Ctrl', 'Shift', 'S'], label: 'Show Mini-HUD (desktop app)' },
      { keys: ['↑', '↓'], label: 'Move between results' },
      { keys: ['Enter'], label: 'Run selected command' },
      { keys: ['Esc'], label: 'Close dialogs, palette and Mini-HUD' },
    ],
  },
};

/* ---------- Fuzzy matching (accent-insensitive) ---------- */
const normalize = (value) =>
  String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

function fuzzyMatch(query, text) {
  const q = normalize(query).trim();
  const t = normalize(text);
  if (!q) return { score: 0, indices: [] };

  const direct = t.indexOf(q);
  if (direct !== -1) {
    const indices = Array.from({ length: q.length }, (_, i) => direct + i);
    const wordStart = direct === 0 || t[direct - 1] === ' ';
    return { score: 1000 - direct * 3 + (wordStart ? 250 : 0), indices };
  }

  let cursor = 0;
  let prev = -2;
  let score = 0;
  const indices = [];
  for (const ch of q) {
    if (ch === ' ') continue;
    const found = t.indexOf(ch, cursor);
    if (found === -1) return null;
    indices.push(found);
    score += found === prev + 1 ? 18 : 2;
    if (found === 0 || t[found - 1] === ' ') score += 12;
    prev = found;
    cursor = found + 1;
  }
  return { score, indices };
}

function scoreEntry(query, entry) {
  const label = fuzzyMatch(query, entry.label);
  const meta = fuzzyMatch(query, `${entry.keywords || ''} ${entry.group || ''}`);
  const labelScore = label ? label.score : -1;
  const metaScore = meta ? meta.score * 0.55 : -1;
  if (labelScore < 0 && metaScore < 0) return null;
  return labelScore >= metaScore
    ? { score: labelScore, indices: label.indices }
    : { score: metaScore, indices: [] };
}

function Highlight({ text, indices }) {
  if (!indices || indices.length === 0) return <>{text}</>;
  const marks = new Set(indices);
  return (
    <>
      {text.split('').map((ch, i) =>
        marks.has(i) ? (
          <mark key={i} className="cmdk-mark">
            {ch}
          </mark>
        ) : (
          <React.Fragment key={i}>{ch}</React.Fragment>
        )
      )}
    </>
  );
}

function readRecent() {
  try {
    const raw = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
    return Array.isArray(raw) ? raw.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function pushRecent(id) {
  try {
    const next = [id, ...readRecent().filter((x) => x !== id)].slice(0, RECENT_LIMIT);
    localStorage.setItem(RECENT_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage errors
  }
}

async function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall back to textarea copy
    }
  }
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.setAttribute('readonly', '');
  ta.style.position = 'fixed';
  ta.style.top = '-9999px';
  document.body.appendChild(ta);
  ta.select();
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch {
    ok = false;
  } finally {
    ta.remove();
  }
  return ok;
}

function triggerDownload(url) {
  const a = document.createElement('a');
  a.href = url;
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  a.remove();
}

/* ---------- Component ---------- */
export default function CommandPalette({
  open,
  initialMode = 'list',
  onClose,
  lang,
  theme,
  sidebarCollapsed,
  pages,
  version,
  liveLatest,
  liveConnected,
  onNavigate,
  onToggleTheme,
  onToggleSidebar,
  onToggleLang,
  onOpenHud,
}) {
  const copy = COPY[lang] || COPY.en;
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [mode, setMode] = useState('list'); // 'list' | 'shortcuts'
  const [toast, setToast] = useState(null);
  const [recentIds, setRecentIds] = useState(readRecent);
  const inputRef = useRef(null);
  const listRef = useRef(null);
  const toastTimer = useRef(null);

  const showToast = useCallback((text, tone = 'neutral') => {
    setToast({ text, tone });
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2600);
  }, []);

  useEffect(() => () => toastTimer.current && clearTimeout(toastTimer.current), []);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setActiveIndex(0);
    setMode(initialMode === 'shortcuts' ? 'shortcuts' : 'list');
    setRecentIds(readRecent());
    const id = requestAnimationFrame(() => inputRef.current?.focus());
    return () => cancelAnimationFrame(id);
  }, [open, initialMode]);

  const actions = useMemo(
    () => [
      {
        id: 'act:theme',
        label: theme === 'light' ? copy.actThemeDark : copy.actThemeLight,
        icon: theme === 'light' ? Moon : Sun,
        hint: ['Alt', 'T'],
        keywords: 'theme tema dark light oscuro claro modo apariencia appearance',
        run: () => {
          onToggleTheme?.();
          return 'keep';
        },
      },
      {
        id: 'act:sidebar',
        label: sidebarCollapsed ? copy.actSidebarExpand : copy.actSidebarCollapse,
        icon: PanelLeft,
        hint: ['Ctrl', 'B'],
        keywords: 'sidebar barra lateral menu colapsar expandir compact rail',
        run: () => {
          onToggleSidebar?.();
          return 'keep';
        },
      },
      {
        id: 'act:lang',
        label: copy.actLang,
        icon: Languages,
        keywords: 'idioma language english español spanish ingles traducir',
        run: () => {
          onToggleLang?.();
          return 'keep';
        },
      },
      {
        id: 'act:spec',
        label: copy.actSpec,
        icon: Copy,
        keywords: 'ficha spec card markdown copiar copy soporte support issue',
        run: async () => {
          try {
            const res = await fetch('/api/spec-card');
            const body = await res.json();
            if (!res.ok || !body?.markdown) throw new Error();
            const ok = await copyText(body.markdown);
            showToast(ok ? copy.toastCopied : copy.toastCopyErr, ok ? 'ok' : 'error');
          } catch {
            showToast(copy.toastCopyErr, 'error');
          }
          return 'keep';
        },
      },
      {
        id: 'act:hud',
        label: copy.actHud,
        icon: AppWindow,
        hint: ['Ctrl', 'Shift', 'S'],
        keywords: 'mini hud widget flotante floating overlay',
        run: () => {
          onOpenHud?.();
          return 'close';
        },
      },
      {
        id: 'act:doctor',
        label: copy.actDoctor,
        icon: Stethoscope,
        keywords: 'doctor optimizar optimize checkup auditoria audit',
        run: () => {
          onNavigate?.('/doctor');
          return 'close';
        },
      },
      {
        id: 'act:pdf',
        label: copy.actPdf,
        icon: FileText,
        keywords: 'pdf reporte report exportar export imprimir print',
        run: () => {
          window.open('/api/report?format=pdf', '_blank', 'noopener,noreferrer');
          return 'close';
        },
      },
      {
        id: 'act:csv',
        label: copy.actCsv,
        icon: FileDown,
        keywords: 'csv excel reporte report descargar download',
        run: () => {
          triggerDownload('/api/report?format=csv');
          showToast(copy.toastDownload);
          return 'keep';
        },
      },
      {
        id: 'act:json',
        label: copy.actJson,
        icon: FileDown,
        keywords: 'json reporte report descargar download api',
        run: () => {
          triggerDownload('/api/report?format=json');
          showToast(copy.toastDownload);
          return 'keep';
        },
      },
      {
        id: 'act:defender',
        label: copy.actDefender,
        icon: ShieldCheck,
        keywords: 'defender windows security seguridad antivirus firewall',
        run: async () => {
          try {
            const res = await fetch('/api/security/open-defender', { method: 'POST' });
            if (!res.ok) throw new Error();
            showToast(copy.toastDefender, 'ok');
          } catch {
            showToast(copy.toastDefenderErr, 'error');
          }
          return 'keep';
        },
      },
      {
        id: 'act:update',
        label: copy.actUpdate,
        icon: RefreshCw,
        keywords: 'update actualizar actualizacion version release github',
        run: async () => {
          showToast(copy.toastChecking);
          try {
            const res = await fetch('/api/update-check?refresh=true');
            const data = await res.json();
            if (data?.offline) showToast(copy.toastOffline, 'error');
            else if (data?.hasUpdate) showToast(copy.toastNewVersion(data.latestVersion), 'warn');
            else showToast(copy.toastUpToDate(data?.currentVersion || version), 'ok');
          } catch {
            showToast(copy.toastOffline, 'error');
          }
          return 'keep';
        },
      },
      {
        id: 'act:repo',
        label: copy.actRepo,
        icon: Github,
        keywords: 'github repo repositorio codigo source star estrella',
        run: () => {
          window.open(REPO_URL, '_blank', 'noopener,noreferrer');
          return 'close';
        },
      },
      {
        id: 'act:shortcuts',
        label: copy.actShortcuts,
        icon: Keyboard,
        hint: ['?'],
        keywords: 'atajos shortcuts teclado keyboard ayuda help hotkeys',
        run: () => {
          setMode('shortcuts');
          return 'keep';
        },
      },
    ].map((a) => ({ ...a, kind: 'action', group: copy.groupActions })),
    [copy, theme, sidebarCollapsed, version, onToggleTheme, onToggleSidebar, onToggleLang, onOpenHud, onNavigate, showToast]
  );

  const pageEntries = useMemo(
    () =>
      (pages || []).map((p) => ({
        id: `page:${p.to}`,
        kind: 'page',
        label: p.label,
        icon: p.icon,
        group: p.group,
        keywords: p.keywords,
        run: () => {
          onNavigate?.(p.to);
          return 'close';
        },
      })),
    [pages, onNavigate]
  );

  const sections = useMemo(() => {
    const all = [...actions, ...pageEntries];
    const q = query.trim();

    if (!q) {
      const byId = new Map(all.map((e) => [e.id, e]));
      const recent = recentIds.map((id) => byId.get(id)).filter(Boolean);
      const recentSet = new Set(recent.map((e) => e.id));
      const out = [];
      if (recent.length) out.push({ title: copy.groupRecent, items: recent, recent: true });
      out.push({ title: copy.groupActions, items: actions.filter((a) => !recentSet.has(a.id)) });
      out.push({ title: copy.groupNavigation, items: pageEntries.filter((p) => !recentSet.has(p.id)) });
      return out.filter((s) => s.items.length > 0);
    }

    const ranked = all
      .map((entry) => {
        const m = scoreEntry(q, entry);
        return m ? { ...entry, _score: m.score, _indices: m.indices } : null;
      })
      .filter(Boolean)
      .sort((a, b) => b._score - a._score)
      .slice(0, 14);

    return ranked.length ? [{ title: copy.groupResults, items: ranked }] : [];
  }, [actions, pageEntries, query, recentIds, copy]);

  const flat = useMemo(() => sections.flatMap((s) => s.items), [sections]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, mode]);

  useEffect(() => {
    const node = listRef.current?.querySelector(`[data-index="${activeIndex}"]`);
    node?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex]);

  const runEntry = useCallback(
    async (entry) => {
      if (!entry) return;
      pushRecent(entry.id);
      setRecentIds(readRecent());
      const result = await entry.run();
      if (result === 'close') onClose?.();
    },
    [onClose]
  );

  const onKeyDown = (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      if (mode === 'shortcuts') setMode('list');
      else onClose?.();
      return;
    }
    if (mode !== 'list') {
      if (event.key === 'Backspace' || event.key === 'ArrowLeft') setMode('list');
      return;
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((i) => (flat.length ? (i + 1) % flat.length : 0));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((i) => (flat.length ? (i - 1 + flat.length) % flat.length : 0));
    } else if (event.key === 'Enter') {
      event.preventDefault();
      runEntry(flat[activeIndex]);
    } else if (event.key === '?' && !query) {
      event.preventDefault();
      setMode('shortcuts');
    }
  };

  if (!open) return null;

  const cpu = liveLatest?.cpu?.total;
  const ram = liveLatest?.memory?.percent;
  let runningIndex = -1;

  return (
    <div
      className="cmdk-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose?.();
      }}
    >
      <div
        className="cmdk-panel"
        role="dialog"
        aria-modal="true"
        aria-label={copy.placeholder}
        onKeyDown={onKeyDown}
      >
        <div className="cmdk-input-row">
          {mode === 'shortcuts' ? (
            <button
              type="button"
              className="cmdk-back-btn"
              onClick={() => {
                setMode('list');
                inputRef.current?.focus();
              }}
              aria-label={copy.footerBack}
            >
              <ArrowLeft size={16} />
            </button>
          ) : (
            <Search size={17} className="cmdk-input-icon" />
          )}
          <input
            ref={inputRef}
            className="cmdk-input"
            type="text"
            value={mode === 'shortcuts' ? '' : query}
            readOnly={mode === 'shortcuts'}
            placeholder={mode === 'shortcuts' ? copy.shortcutsPlaceholder : copy.placeholder}
            onChange={(e) => setQuery(e.target.value)}
            spellCheck={false}
            autoComplete="off"
            aria-autocomplete="list"
            aria-controls="cmdk-list"
            aria-activedescendant={flat[activeIndex] ? `cmdk-item-${activeIndex}` : undefined}
          />
          <kbd className="cmdk-kbd">Esc</kbd>
        </div>

        {mode === 'shortcuts' ? (
          <div className="cmdk-list cmdk-shortcuts">
            {copy.shortcuts.map((s) => (
              <div key={s.label} className="cmdk-shortcut-row">
                <span>{s.label}</span>
                <span className="cmdk-keys">
                  {s.keys.map((k) => (
                    <kbd key={k} className="cmdk-kbd">
                      {k}
                    </kbd>
                  ))}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="cmdk-list" id="cmdk-list" role="listbox" ref={listRef}>
            {flat.length === 0 && <div className="cmdk-empty">{copy.empty}</div>}
            {sections.map((section) => (
              <div key={section.title} className="cmdk-section">
                <div className="cmdk-group-label">
                  {section.recent && <Clock size={11} />}
                  {section.title}
                </div>
                {section.items.map((entry) => {
                  runningIndex += 1;
                  const index = runningIndex;
                  const Icon = entry.icon;
                  const active = index === activeIndex;
                  return (
                    <div
                      key={entry.id}
                      id={`cmdk-item-${index}`}
                      data-index={index}
                      role="option"
                      aria-selected={active}
                      className={`cmdk-item ${active ? 'active' : ''}`}
                      onMouseMove={() => index !== activeIndex && setActiveIndex(index)}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => runEntry(entry)}
                    >
                      <span className="cmdk-item-icon">{Icon && <Icon size={15} strokeWidth={1.9} />}</span>
                      <span className="cmdk-item-label">
                        <Highlight text={entry.label} indices={entry._indices} />
                      </span>
                      <span className="cmdk-item-meta">
                        {entry.hint ? (
                          <span className="cmdk-keys">
                            {entry.hint.map((k) => (
                              <kbd key={k} className="cmdk-kbd">
                                {k}
                              </kbd>
                            ))}
                          </span>
                        ) : (
                          <span className="cmdk-item-kind">
                            {entry.kind === 'page' ? entry.group : copy.kindAction}
                          </span>
                        )}
                        {active && <CornerDownLeft size={13} className="cmdk-enter-icon" />}
                      </span>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        )}

        <div className="cmdk-footer">
          <div className="cmdk-footer-left">
            {toast ? (
              <span className={`cmdk-toast ${toast.tone}`}>{toast.text}</span>
            ) : mode === 'shortcuts' ? (
              <span className="cmdk-hint">
                <kbd className="cmdk-kbd">Esc</kbd> {copy.footerBack}
              </span>
            ) : (
              <>
                <span className="cmdk-hint">
                  <kbd className="cmdk-kbd">
                    <ArrowUp size={10} />
                  </kbd>
                  <kbd className="cmdk-kbd">
                    <ArrowDown size={10} />
                  </kbd>
                  {copy.footerNavigate}
                </span>
                <span className="cmdk-hint">
                  <kbd className="cmdk-kbd">Enter</kbd> {copy.footerSelect}
                </span>
                <span className="cmdk-hint">
                  <kbd className="cmdk-kbd">Esc</kbd> {copy.footerClose}
                </span>
              </>
            )}
          </div>
          <div className="cmdk-footer-right tabular">
            <span className={`cmdk-live-dot ${liveConnected ? 'on' : ''}`} />
            {typeof cpu === 'number' && typeof ram === 'number'
              ? `CPU ${Math.round(cpu)}% · RAM ${Math.round(ram)}%`
              : 'SysLoom'}
            <span className="cmdk-version">v{version}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
