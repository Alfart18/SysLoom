import React, { useEffect, useState } from 'react';
import {
  Sparkles,
  Trash2,
  RefreshCw,
  CheckSquare,
  Square,
  HardDrive,
  FolderOpen,
  Search,
  Folder,
  File,
} from 'lucide-react';
import { useApiData } from '../hooks/useApiData';
import LoadingSkeleton from '../components/LoadingSkeleton';
import ConfirmModal from '../components/ConfirmModal';
import { useLanguage } from '../i18n/LanguageContext';

const LARGE_TARGETS = ['Downloads', 'Desktop', 'Documents', 'Videos', 'Pictures', 'Home'];
const MIN_SIZE_OPTIONS = [25, 100, 250, 500];

function formatSizeMB(mb) {
  const value = Number(mb) || 0;
  if (value >= 1024) {
    return `${(value / 1024).toFixed(2)} GB`;
  }
  return `${value.toFixed(1)} MB`;
}

function formatDuration(ms) {
  const num = Number(ms) || 0;
  if (num >= 1000) return `${(num / 1000).toFixed(2)}s`;
  return `${Math.round(num)} ms`;
}

export default function StorageCleaner() {
  const { lang, t } = useLanguage();
  const [activeTab, setActiveTab] = useState('safe'); // 'safe' | 'large'

  // Safe Cleaner state (preserved 100%)
  const { data, loading, refreshing, error, reload } = useApiData('/api/cleaner/scan');
  const [selected, setSelected] = useState([]);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [cleaning, setCleaning] = useState(false);
  const [notice, setNotice] = useState(null);

  // Large Files Analyzer state
  const [target, setTarget] = useState('Downloads');
  const [minSizeMB, setMinSizeMB] = useState(100);
  const [largeData, setLargeData] = useState(null);
  const [largeLoading, setLargeLoading] = useState(false);
  const [largeError, setLargeError] = useState(null);
  const [revealingId, setRevealingId] = useState(null);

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
      if (!res.ok) throw new Error(body.message || t.cleaner.cleanError);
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

  const handleScanLargeFiles = async (overrideTarget, overrideMin) => {
    const scanTarget = overrideTarget ?? target;
    const scanMin = overrideMin ?? minSizeMB;
    setLargeLoading(true);
    setLargeError(null);
    setNotice(null);
    try {
      const url = `/api/cleaner/large-files?target=${encodeURIComponent(scanTarget)}&minSizeMB=${encodeURIComponent(scanMin)}`;
      const res = await fetch(url);
      const body = await res.json();
      if (!res.ok) throw new Error(body.message || t.cleaner.scanError);
      setLargeData(body);
    } catch (err) {
      setLargeError(err.message || t.cleaner.scanError);
    } finally {
      setLargeLoading(false);
    }
  };

  const handleRevealFile = async (fileId) => {
    setRevealingId(fileId);
    setNotice(null);
    try {
      const res = await fetch('/api/cleaner/reveal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: fileId }),
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body.message || t.cleaner.revealError);
      setNotice({ type: 'success', text: body.message || t.cleaner.revealSuccess });
    } catch (err) {
      setNotice({ type: 'error', text: err.message || t.cleaner.revealError });
    } finally {
      setRevealingId(null);
    }
  };

  const locale = lang === 'es' ? 'es-ES' : 'en-US';
  const topFolders = largeData?.topFolders || [];
  const largestFiles = largeData?.largeFiles || [];
  const maxFolderMB = topFolders.reduce((max, f) => Math.max(max, Number(f.sizeMB) || 0), 1);

  return (
    <div>
      <div className="page-head">
        <div>
          <h1 className="page-title">{t.cleaner.pageTitle}</h1>
          <p className="page-subtitle">{t.cleaner.pageSubtitle}</p>
        </div>

        <div className="page-actions">
          <div className="segmented" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'safe'}
              className={`segmented-btn ${activeTab === 'safe' ? 'active' : ''}`}
              onClick={() => setActiveTab('safe')}
            >
              <Sparkles size={14} />
              {t.cleaner.tabSafe}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'large'}
              className={`segmented-btn ${activeTab === 'large' ? 'active' : ''}`}
              onClick={() => setActiveTab('large')}
            >
              <HardDrive size={14} />
              {t.cleaner.tabLarge}
            </button>
          </div>

          {activeTab === 'safe' && (
            <>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={reload}
                disabled={loading || refreshing || cleaning}
              >
                <RefreshCw size={15} className={refreshing ? 'spin-icon' : ''} />
                {t.cleaner.rescan}
              </button>
              <button
                type="button"
                className="btn btn-primary"
                disabled={loading || selected.length === 0 || cleaning}
                onClick={() => setConfirmOpen(true)}
              >
                <Trash2 size={15} />
                {t.cleaner.cleanSelected(selectedSizeMB.toFixed(1))}
              </button>
            </>
          )}
        </div>
      </div>

      {notice && (
        <div className={`alert-banner ${notice.type}`}>
          <span>{notice.text}</span>
          <button type="button" className="btn btn-secondary" onClick={() => setNotice(null)}>
            {t.common.close}
          </button>
        </div>
      )}

      {activeTab === 'safe' && (
        <>
          {loading && <LoadingSkeleton message={t.cleaner.loadingSafe} cards={4} />}

          {!loading && error && (
            <div className="alert-banner error">
              <span>
                {t.common.errorPrefix}: {error}
              </span>
              <button type="button" className="btn btn-secondary" onClick={reload}>
                {t.common.retry}
              </button>
            </div>
          )}

          {!loading && !error && data && (
            <div className="stack-cards">
              <section className="card">
                <div className="card-head">
                  <h2 className="card-title">
                    <Sparkles size={16} color="var(--primary)" />
                    {t.cleaner.recoverableTitle}
                  </h2>
                  <span className="pill blue tabular" style={{ fontSize: '0.82rem' }}>
                    {t.cleaner.totalLabel(data.totalMB)}
                  </span>
                </div>

                <div className="table-scroll">
                  <table className="clean-table">
                    <thead>
                      <tr>
                        <th style={{ width: 42 }}></th>
                        <th>{t.cleaner.colCategory}</th>
                        <th>{t.cleaner.colLocation}</th>
                        <th>{t.cleaner.colFiles}</th>
                        <th>{t.cleaner.colSize}</th>
                        <th>{t.cleaner.colRisk}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.categories.map((cat) => {
                        const checked = selected.includes(cat.id);
                        const isSafe = cat.risk === 'Seguro';
                        return (
                          <tr
                            key={cat.id}
                            style={{
                              cursor: cat.canClean ? 'pointer' : 'default',
                              opacity: cat.canClean ? 1 : 0.6,
                            }}
                            onClick={() => cat.canClean && toggleSelect(cat.id)}
                          >
                            <td>
                              {cat.canClean ? (
                                checked ? (
                                  <CheckSquare size={17} color="var(--primary)" />
                                ) : (
                                  <Square size={17} color="var(--text-muted)" />
                                )
                              ) : (
                                <Square size={17} color="var(--border-strong)" />
                              )}
                            </td>
                            <td>
                              <div style={{ fontWeight: 600 }}>{cat.name}</div>
                              <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                                {cat.description}
                              </div>
                            </td>
                            <td
                              className="mono"
                              style={{
                                color: 'var(--text-muted)',
                                maxWidth: 260,
                                wordBreak: 'break-all',
                              }}
                            >
                              {cat.path}
                            </td>
                            <td className="tabular">{cat.files.toLocaleString(locale)}</td>
                            <td className="tabular">
                              <strong>{cat.sizeMB} MB</strong>
                            </td>
                            <td>
                              <span className={`pill ${isSafe ? 'mint' : 'amber'}`}>
                                {isSafe ? t.cleaner.riskSafe : t.cleaner.riskModerate}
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
        </>
      )}

      {activeTab === 'large' && (
        <div className="stack-cards">
          <section className="card">
            <div className="card-head">
              <div>
                <h2 className="card-title">
                  <HardDrive size={16} color="var(--primary)" />
                  {t.cleaner.largeTitle}
                </h2>
                <p className="page-subtitle">{t.cleaner.largeSubtitle}</p>
              </div>
            </div>

            <div className="analyzer-controls">
              <div className="control-field">
                <label className="control-label" htmlFor="large-target-select">
                  {t.cleaner.targetLabel}
                </label>
                <select
                  id="large-target-select"
                  className="select-clean"
                  value={target}
                  onChange={(e) => setTarget(e.target.value)}
                  disabled={largeLoading}
                >
                  {LARGE_TARGETS.map((tgt) => (
                    <option key={tgt} value={tgt}>
                      {t.cleaner.targets[tgt] || tgt}
                    </option>
                  ))}
                </select>
              </div>

              <div className="control-field">
                <label className="control-label" htmlFor="large-min-size-select">
                  {t.cleaner.minSizeLabel}
                </label>
                <select
                  id="large-min-size-select"
                  className="select-clean"
                  value={minSizeMB}
                  onChange={(e) => setMinSizeMB(Number(e.target.value))}
                  disabled={largeLoading}
                >
                  {MIN_SIZE_OPTIONS.map((sz) => (
                    <option key={sz} value={sz}>
                      {sz} MB
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                className="btn btn-primary"
                onClick={() => handleScanLargeFiles()}
                disabled={largeLoading}
              >
                <Search size={14} />
                {largeLoading ? t.cleaner.scanningBtn : t.cleaner.scanBtn}
              </button>
            </div>

            {largeData && !largeLoading && (
              <div className="summary-pills" style={{ marginTop: 16 }}>
                <span className="pill tabular">
                  {t.cleaner.summaryScanned(
                    (largeData.scannedFiles ?? 0).toLocaleString(locale)
                  )}
                </span>
                <span className="pill blue tabular">
                  {t.cleaner.summaryLargeSize((largeData.totalLargeMB ?? 0).toFixed(1))}
                </span>
                <span className="pill tabular">
                  {t.cleaner.summaryDuration(formatDuration(largeData.durationMs))}
                </span>
                {largeData.target?.path && (
                  <span className="pill mono">{largeData.target.path}</span>
                )}
              </div>
            )}
          </section>

          {largeLoading && <LoadingSkeleton message={t.cleaner.scanningMsg} cards={4} />}

          {!largeLoading && largeError && (
            <div className="alert-banner error">
              <span>
                {t.common.errorPrefix}: {largeError}
              </span>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => handleScanLargeFiles()}
              >
                {t.common.retry}
              </button>
            </div>
          )}

          {!largeLoading && !largeError && !largeData && (
            <section className="card">
              <p className="page-subtitle">{t.cleaner.emptyLargePrompt}</p>
            </section>
          )}

          {!largeLoading && !largeError && largeData && (
            <>
              <section className="card">
                <div className="card-head">
                  <h2 className="card-title">
                    <Folder size={16} color="var(--primary)" />
                    {t.cleaner.topFoldersTitle}
                  </h2>
                  <span className="pill tabular">{topFolders.length}</span>
                </div>

                {topFolders.length === 0 ? (
                  <p className="page-subtitle">{t.cleaner.topFoldersEmpty}</p>
                ) : (
                  <div className="folder-list">
                    {topFolders.map((folder) => {
                      const pct = Math.max(
                        2,
                        Math.min(100, Math.round(((Number(folder.sizeMB) || 0) / maxFolderMB) * 100))
                      );
                      return (
                        <div key={folder.name} className="folder-row">
                          <div className="folder-row-head">
                            <span className="folder-row-path mono">{folder.name}</span>
                            <span className="folder-row-meta tabular">
                              <strong>{formatSizeMB(folder.sizeMB)}</strong> ·{' '}
                              {(folder.fileCount ?? 0).toLocaleString(locale)}{' '}
                              {t.cleaner.colFiles.toLowerCase()}
                            </span>
                          </div>
                          <div className="bar-track" style={{ marginTop: 2 }}>
                            <div className="bar-fill" style={{ width: `${pct}%` }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>

              <section className="card">
                <div className="card-head">
                  <h2 className="card-title">
                    <File size={16} color="var(--primary)" />
                    {t.cleaner.largestFilesTitle}
                  </h2>
                  <span className="pill blue tabular">{largestFiles.length}</span>
                </div>

                {largestFiles.length === 0 ? (
                  <p className="page-subtitle">{t.cleaner.emptyLargeResult}</p>
                ) : (
                  <div className="table-scroll">
                    <table className="clean-table">
                      <thead>
                        <tr>
                          <th>{t.cleaner.colFileName}</th>
                          <th>{t.cleaner.colRelPath}</th>
                          <th>{t.cleaner.colSize}</th>
                          <th>{t.cleaner.colModified}</th>
                          <th>{t.cleaner.colAction}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {largestFiles.map((file) => (
                          <tr key={file.id}>
                            <td>
                              <strong>{file.name}</strong>
                            </td>
                            <td
                              className="mono"
                              style={{
                                color: 'var(--text-secondary)',
                                maxWidth: 320,
                                wordBreak: 'break-all',
                              }}
                            >
                              {file.relativePath}
                            </td>
                            <td className="tabular">
                              <strong>{formatSizeMB(file.sizeMB)}</strong>
                            </td>
                            <td className="tabular" style={{ color: 'var(--text-secondary)' }}>
                              {file.modifiedAt
                                ? new Date(file.modifiedAt).toLocaleDateString(locale)
                                : '—'}
                            </td>
                            <td>
                              <button
                                type="button"
                                className="btn btn-secondary"
                                style={{ padding: '5px 10px', fontSize: '0.76rem' }}
                                disabled={revealingId === file.id}
                                onClick={() => handleRevealFile(file.id)}
                              >
                                <FolderOpen size={13} />
                                {revealingId === file.id
                                  ? t.cleaner.revealingBtn
                                  : t.cleaner.revealBtn}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            </>
          )}
        </div>
      )}

      <ConfirmModal
        open={confirmOpen}
        title={t.cleaner.confirmTitle}
        message={
          <>
            {t.cleaner.confirmMessagePart1}{' '}
            <strong>{t.cleaner.confirmCategories(selected.length)}</strong>{' '}
            {t.cleaner.confirmMessagePart2} <strong>{selectedSizeMB.toFixed(1)} MB</strong>
            {t.cleaner.confirmMessagePart3}
          </>
        }
        confirmLabel={t.cleaner.confirmLabel}
        busy={cleaning}
        onConfirm={handleClean}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}
