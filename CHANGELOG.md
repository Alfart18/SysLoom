# Changelog

All notable changes to **SysLoom** are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [2.6.0] - 2026-12-31

### Added
- **Global Command Palette (`Ctrl+K` / `/` / `?`) (`CommandPalette.jsx`):** Spotlight/Linear-style keyboard-first launcher with accent-insensitive fuzzy matching, highlighted match characters, recent items history (`localStorage`), live CPU/RAM status footer, and 13 instant system actions (toggle Light/Dark theme, collapse/expand sidebar, switch EN/ES language, copy Markdown Spec Card, open Mini-HUD, launch PC Doctor, export PDF/CSV/JSON reports, open Windows Security, check GitHub Releases for updates, open GitHub repo, and view Keyboard Shortcuts sheet).
- **Keyboard Shortcuts Cheat Sheet (`?`):** Pressing `?` outside text inputs (or clicking the topbar keyboard icon) opens the complete shortcuts overlay immediately.
- **Collapsible Compact Rail Sidebar (`Ctrl+B`):** Toggle between the full architectural sidebar (`248 px`) and a distraction-free `68 px` icon rail with persistent state and hover tooltips.
- **Executive Quick-Launch Cockpit Strip (`Dashboard.jsx`):** Added a 4-card priority quick-access bar on the Dashboard for **PC Doctor**, **Security Center**, **Storage & Large Files**, and **Processes & Ports** (with live process count).

## [2.5.1] - 2026-12-19

### Fixed
- Fixed GitHub Actions cross-platform release builds failing on tag pushes by setting `"publish": null` in `package.json` and passing `--publish never` to `electron-builder` (preventing premature auto-publish attempts before the centralized `publish` job).
- Updated `publish` job condition in `.github/workflows/release.yml` so available platform installers still publish even if one OS runner fails.

### Changed
- Replaced legacy neon 256×256 `build/icon.png` with a sober **512×512** slate/white app icon matching the new brand identity (fixing macOS/Linux icon size requirements) and generated a multi-resolution Windows `build/icon.ico` (`16`–`256 px`).
- Added [docs/ARCHITECTURE-TAURI-ROADMAP.md](docs/ARCHITECTURE-TAURI-ROADMAP.md) documenting the polyglot v3.x roadmap (Rust/Tauri v2 shell ~10–15 MB, fast `jwalk`/`sha2` scanner, optional C# ETW sensors).

## [2.5.0] - 2026-12-19

### Added
- **Security Center (`securityService.js`, `SecurityCenter.jsx`):** Added a native, zero-bloat security workspace with no custom kernel driver:
  - **Windows Defender Integration (`GET /api/security/status`, `POST /api/security/open-defender`):** Reports real-time protection status, firewall profiles, signature freshness, and threat history, with a direct shortcut to Windows Security / Defender.
  - **1-Click Quick Scan & Signature Updates (`POST /api/security/quick-scan`, `POST /api/security/update-signatures`, `GET /api/security/scan-state`):** Trigger and track Defender Quick Scans and definition updates right from SysLoom.
  - **Authenticode Signature & Local SHA-256 Inspector (`POST /api/security/inspect`):** Inspects executables running from risky user-writable folders (`%TEMP%`, `Downloads`, `Public`) for digital signatures and local SHA-256 hashes, with 1-click **VirusTotal hash-only lookup** (never uploads files).
  - **Exposed Listening Ports Audit (`GET /api/security/audit`):** Flags services listening on `0.0.0.0` or `::` that are reachable outside `127.0.0.1`.
- **Objective Competitor Comparison Documentation:** Added respectful, strictly factual comparison tables (with trademark disclaimer) in `README.md`, `README.es.md`, and the GitHub Pages landing site (`docs/index.html`).
- **Updated Documentation & Landing Preview:** Added `docs/screenshots/security-center.png` to the READMEs and the GitHub Pages preview switcher, plus the Security Center feature card and updated `/api/security/*` endpoint docs.

---

## [2.4.0] - 2026-12-19

### Added
- **Floating Mini-HUD (`Ctrl+Shift+S`):** Always-on-top compact telemetry overlay accessible globally with live CPU/RAM stats, **Top Processes**, 1-click **Open Port** release, and **Copy Spec MD**—no need to restore the full desktop window.
- **Live System Tray Stats & Quick Actions:** Real-time CPU and RAM tooltip updates and context menu quick actions right from the taskbar / menu bar.
- **1-Click PC Doctor (`GET /api/doctor/audit` & `POST /api/doctor/fix`):** Guided diagnostic checkup and allowlisted safe optimization workflow displaying a real **Before vs. After** comparison.
- **Cross-Platform Release CI Matrix:** Automated desktop builds targeting **Windows** (`.exe` Setup & Portable), **Linux** (`.AppImage`), and **macOS** (`.dmg`).
- **WinGet Manifest Generator:** Added tooling to prepare `Alfart18.SysLoom` manifests for Windows Package Manager (`winget-pkgs`) distribution.
- **IT Admin Guide (`docs/FOR-IT-ADMINS.md`):** Documented silent NSIS deployment (`/S`), portable usage, scheduled CLI inventory exports, SHA256 verification, and security posture for IT teams.
- **Global Documentation & 6-Language READMEs:** Added translated READMEs in Portuguese (`pt-BR`), Simplified Chinese (`zh-CN`), French (`fr`), and German (`de`) under `docs/readme/`, alongside updated English and Spanish READMEs.
- **GitHub Pages Landing Site (`docs/index.html` & `.github/workflows/pages.yml`):** Sober white/slate institutional landing page with Light/Dark preview switcher, copyable install commands, and automated Pages deployment workflow.
- **README Banner & Animated Demo:** Integrated top banner (`docs/media/banner-en.png`) and animated showcase (`docs/media/demo-en.gif`) directly into READMEs.

### Fixed
- **Copy Spec MD Feedback:** Eliminated duplicate checkmark rendered on the Copy Spec MD button after copying.
- **Dynamic Localized `<title>`:** Browser/window document title now updates dynamically when switching between English and Spanish.

---

## [2.3.0] - 2026-12-19

### Added
- **Electron System Tray Support:** Minimize SysLoom to the Windows System Tray for instant one-click access and clean background telemetry without cluttering the taskbar.
- **1-Click Copy Markdown Spec Card (`GET /api/spec-card`):** Generate and copy a structured Markdown hardware and OS summary directly from the Dashboard for GitHub issues, bug reports, and support requests.
- **Large Files Analyzer (`GET /api/cleaner/large-files` & `POST /api/cleaner/reveal`):** Discover the heaviest files consuming disk space via `diskAnalyzerService.js` and safely reveal validated entries in the native file explorer.
- **Bilingual UI (English / Spanish):** Added live language switching powered by `web/src/i18n/LanguageContext.jsx`.
- **Update Checker (`GET /api/update-check`):** Added `updateService.js` to check GitHub Releases for newer versions of SysLoom without intrusive background tracking.
- **Global GitHub Documentation:** Added English-first [README.md](./README.md), complete Spanish mirror [README.es.md](./README.es.md), screenshot previews, and this [CHANGELOG.md](./CHANGELOG.md).

### Changed
- **Sober Technical Light & Dark UI Redesign:** Overhauled the visual design system (`web/src/styles/theme.css`) with a restrained, high-contrast technical palette, sharper hierarchy, and cleaner data presentation—eliminating noisy rainbow gradients.
- **Storage Suite Workflow:** Integrated the Large Files Analyzer alongside the allowlisted Safe Storage Cleaner for a unified disk management experience.

### Fixed
- **Structured JSON 404 Handler:** Unknown `/api/*` endpoints now return a clean JSON `404` response instead of falling through to the static HTML frontend handler.

---

## [2.2.0] - 2026-12-15

### Added
- **Native Electron Desktop Application:** Added `desktop/main.js` and `desktop/preload.js` bundling the Express backend and React UI into a standalone desktop app.
- **Windows Installers & Portable Builds:** Configured `electron-builder` to produce `SysLoom-Setup-x.x.x.exe` (NSIS installer) and `SysLoom-Portable-x.x.x.exe` (standalone portable binary).
- **Automatic Free-Port Discovery:** Automatically selects an available local port if port `3000` is already occupied.
- **GitHub Actions Release Workflow:** Automated CI checks and Windows release asset publishing on GitHub Releases.

---

## [2.1.0] - 2026-12-14

### Added
- **Unified SysLoom Architecture:** Consolidated the original `Datos_DS_Consola`, `API_Datos_DS`, and `React_DS_Datos` repositories into a single unified Open Source suite (Web UI + REST API + SSE + CLI).
- **Live Telemetry & 12 Diagnostic Modules:** Added real-time Server-Sent Events (`/api/live`) and cached diagnostics for CPU, RAM, Storage, Motherboard, GPU, BIOS/UEFI, USB, OS, Network, and Wi-Fi.
- **System Maintenance Suite:** Added Process & Open Port control, Installed Programs & Dev Runtimes manager, WMI Driver audit with Winget updates, Startup App manager, allowlisted Safe Storage Cleaner, 0–100 Health Score with comparable Snapshots, multi-format reports (PDF, CSV, JSON, Markdown), and an interactive CLI.

[2.6.0]: https://github.com/Alfart18/SysLoom/compare/v2.5.1...v2.6.0
[2.5.1]: https://github.com/Alfart18/SysLoom/compare/v2.5.0...v2.5.1
[2.5.0]: https://github.com/Alfart18/SysLoom/compare/v2.4.0...v2.5.0
[2.4.0]: https://github.com/Alfart18/SysLoom/compare/v2.3.0...v2.4.0
[2.3.0]: https://github.com/Alfart18/SysLoom/compare/v2.2.0...v2.3.0
[2.2.0]: https://github.com/Alfart18/SysLoom/compare/v2.1.0...v2.2.0
[2.1.0]: https://github.com/Alfart18/SysLoom/releases/tag/v2.1.0
