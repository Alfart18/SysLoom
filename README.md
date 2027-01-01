<div align="center">

<img src="docs/media/banner-en.png" alt="SysLoom — Local PC Diagnostics & Telemetry Suite" width="100%">

# SysLoom

**All-in-One Open-Source PC Diagnostics, Live Telemetry, Floating Mini-HUD, PC Doctor, Security Center, Process & Port Control, and Safe Storage Suite.**

**English** · [Español](./README.es.md) · [Português (BR)](./docs/readme/README.pt-BR.md) · [简体中文](./docs/readme/README.zh-CN.md) · [Français](./docs/readme/README.fr.md) · [Deutsch](./docs/readme/README.de.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-0f172a?style=for-the-badge)](./LICENSE)
[![Release](https://img.shields.io/github/v/release/Alfart18/SysLoom?style=for-the-badge&label=Release&color=1e3a8a&labelColor=0f172a)](https://github.com/Alfart18/SysLoom/releases/latest)
[![Downloads](https://img.shields.io/github/downloads/Alfart18/SysLoom/total?style=for-the-badge&label=Downloads&color=334155&labelColor=0f172a)](https://github.com/Alfart18/SysLoom/releases)
[![Platforms](https://img.shields.io/badge/Platforms-Windows%20%7C%20Linux%20%7C%20macOS-475569?style=for-the-badge&labelColor=0f172a)](https://github.com/Alfart18/SysLoom/releases/latest)
[![CI](https://img.shields.io/github/actions/workflow/status/Alfart18/SysLoom/ci.yml?style=for-the-badge&label=CI&color=1e3a8a&labelColor=0f172a)](./.github/workflows/ci.yml)

**Native Desktop App (`.exe` · `.AppImage` · `.dmg`) · Web UI (Light & Dark · EN/ES) · REST API + SSE · Interactive CLI**

[Website](https://alfart18.github.io/SysLoom/) · [Latest Release](https://github.com/Alfart18/SysLoom/releases/latest) · [IT Admin Guide](./docs/FOR-IT-ADMINS.md) · [Changelog](./CHANGELOG.md)

</div>

---

## See it in Action

<p align="center">
  <img src="docs/media/demo-en.gif" alt="SysLoom v2.6.0 Demo" width="100%">
  <br />
  <sub><strong>SysLoom v2.6.0</strong> — Command Palette (<code>Ctrl+K</code>), Collapsible Sidebar (<code>Ctrl+B</code>), Floating Mini-HUD (<code>Ctrl+Shift+S</code>), 1-Click PC Doctor, Security Center &amp; Safe Storage Analyzer</sub>
</p>

<p align="center">
  <img src="docs/screenshots/dashboard-light.png" alt="SysLoom Dashboard — Light Mode (Clean Technical UI)" width="100%" />
  <br />
  <sub><strong>Light Mode</strong> — Clean technical dashboard with live SSE telemetry, health ring, and 1-click Markdown Spec Card</sub>
</p>

<table>
  <tr>
    <td width="50%" align="center">
      <img src="docs/screenshots/dashboard-dark.png" alt="SysLoom Dashboard — Dark Mode (High-Contrast Telemetry)" width="100%" />
      <br />
      <sub><strong>Dark Mode</strong> — High-contrast telemetry interface</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/screenshots/storage-analyzer.png" alt="SysLoom Safe Cleaner & Large Files Analyzer" width="100%" />
      <br />
      <sub><strong>Storage Suite</strong> — Safe Cleaner &amp; Large Files Analyzer</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="docs/screenshots/security-center.png" alt="SysLoom Security Center — Windows Defender, Signature Inspector & Exposed Ports Audit" width="100%" />
      <br />
      <sub><strong>Security Center</strong> — Native Windows Defender integration, Authenticode &amp; SHA-256 inspector</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/screenshots/command-palette.png" alt="SysLoom Command Palette (Ctrl+K) — Fuzzy Search & Instant System Actions" width="100%" />
      <br />
      <sub><strong>Command Palette (<code>Ctrl+K</code>)</strong> — Fuzzy navigation, 13 instant system actions &amp; keyboard shortcuts (<code>?</code>)</sub>
    </td>
  </tr>
</table>

---

## What's New in v2.6.0

- **Global Command Palette (`Ctrl+K` / `/`):** Instant Spotlight-style launcher with accent-insensitive fuzzy matching, recent items memory, live CPU/RAM footer, and 13 built-in system actions (copy Spec Card, export PDF/CSV/JSON, toggle theme/sidebar/language, check updates, launch Defender, and more).
- **Collapsible Icon-Rail Sidebar (`Ctrl+B`) & Shortcuts Sheet (`?`):** Switch between full navigation and a compact `68 px` icon rail, or press `?` anywhere for the full keyboard shortcuts reference.
- **Executive Dashboard Cockpit Strip:** Quick-launch cards at the top of the Dashboard for **PC Doctor**, **Security Center**, **Storage & Large Files**, and **Processes & Ports**.
- **Security Center (v2.5.0+):** Native **Windows Defender** status, Quick Scan, signature updates, **Authenticode & local SHA-256 inspector** (hash-only VirusTotal lookup), and **exposed listening ports (`0.0.0.0` / `::`)** audit.
- **Also in the Suite (v2.4.0+):** Floating **Mini-HUD (`Ctrl+Shift+S`)**, **Live System Tray**, **1-Click PC Doctor** (Before vs. After), cross-platform desktop builds (`.exe`, `.AppImage`, `.dmg`), **[IT Admin Guide](./docs/FOR-IT-ADMINS.md)**, and **[GitHub Pages](https://alfart18.github.io/SysLoom/)** documentation.

---

## Why SysLoom?

- **100% Local & Private:** Runs strictly on `127.0.0.1` with zero tracking, zero ads, and zero background telemetry phoning home.
- **One Sober Native App:** Replaces a dozen scattered utilities (hardware spec viewers, port checkers, startup editors, cache cleaners, and update scanners) with a single fast, distraction-free workspace.
- **Always Within Reach:** Between the **Floating Mini-HUD (`Ctrl+Shift+S`)** and the **Live System Tray**, diagnostics stay one shortcut away without cluttering your desktop.
- **1-Click Markdown Spec Card:** Copy a clean, formatted Markdown hardware & OS summary directly to your clipboard—ready to paste into GitHub issues, bug reports, or tech support threads.
- **Safe Storage & Large Files Analyzer:** Reclaim space safely from allowlisted caches (`%TEMP%`, `npm`, `pip`, `Yarn`, Recycle Bin) and pinpoint oversized files with safe reveal-in-Explorer.
- **Built for Developers, Power Users & IT Teams:** Inspect and free occupied TCP/UDP ports (`3000`, `5432`, `8080`), run **PC Doctor**, audit signed WMI drivers, trigger 1-click **Winget** updates, switch between **English & Spanish** live, or script against the **CLI**, **REST API**, and **SSE** stream.

---

## Core Features

| Module | What's Included |
| :--- | :--- |
| **Dashboard & Live Telemetry** | Real-time SSE charts for CPU, RAM, and network throughput (RX/TX), system overview card, **1-click Copy Markdown Spec Card**, global search, **Update Checker**, **EN / ES bilingual UI**, and a sober technical **Light / Dark** theme. |
| **Floating Mini-HUD & Live Tray** | Global shortcut **`Ctrl+Shift+S`** toggles an always-on-top Mini-HUD showing Top Processes, 1-click Open Port release, and Copy Spec MD, paired with a **Live System Tray** displaying real-time CPU/RAM tooltips and quick actions. |
| **1-Click PC Doctor** | Runs a guided diagnostic audit (`GET /api/doctor/audit`) and applies safe, allowlisted optimizations (`POST /api/doctor/fix`) with an accurate **Before vs. After** comparison. |
| **Security Center** | Native **Windows Defender** integration (real-time status, firewall profiles, signature freshness, 1-click Quick Scan, signature updates, threat history—no custom kernel driver), **Authenticode signature & local SHA-256 inspector** for risky user-writable folders (`%TEMP%`, `Downloads`, `Public`) with **VirusTotal hash-only lookup** (never uploads files), and **exposed listening ports audit (`0.0.0.0` / `::`)**. |
| **Cross-Platform Desktop App** | Native Electron desktop app for **Windows** (`.exe` Setup & Portable), **Linux** (`.AppImage`), and **macOS** (`.dmg`) with embedded local server, automatic free-port selection, and zero Node.js prerequisite. |
| **12 Fast Diagnostic Modules** | Deep inspection of CPU, RAM (summary + physical DIMMs), Storage (SSD/HDD + partitions), Motherboard, Graphics (GPU + displays), BIOS/UEFI, USB, OS, Network, and Wi-Fi backed by an in-memory TTL cache. |
| **Process & Open Port Control** | Per-thread CPU load, active process table with safe **Stop** and **Restart** actions (critical OS processes protected), and a **listening TCP/UDP port auditor** to identify and free occupied dev ports (`3000`, `5432`, `8080`, etc.). |
| **Programs & Dev Runtimes** | Lists real installed OS applications (search, sort by size/date) with a **safe uninstall launcher** that invokes the official uninstaller after confirmation, plus a **Dev Runtimes** tab (Node, Git, Docker, Python, Java, etc.). |
| **Drivers & Winget Updates** | Signed driver inventory via WMI with stale-driver alerts (>3 years), **Winget** package update scanner with 1-click upgrades, and quick shortcuts to **Windows Update (Optional Drivers)** and **Device Manager**. |
| **Startup App Manager** | Inspects applications configured to run at login and lets you enable/disable user startup entries in a 100% reversible way. |
| **Safe Cleaner & Large Files Analyzer** | Scans and cleans strictly allowlisted safe locations (`%TEMP%`, `npm`, `pip`, `Yarn`, Recycle Bin) while skipping locked files gracefully, paired with a **Large Files Analyzer** to locate heavy files and reveal them safely in File Explorer. |
| **Health Score, Snapshots & Reports** | **0–100 Health Score** with actionable checks (RAM, disk space, S.M.A.R.T., temperatures, startup load, battery), comparable historical **Snapshots**, and export to **Printable PDF**, **CSV (Excel)**, **JSON**, and **Markdown**. |
| **Interactive CLI & Automation** | Full terminal menu and headless CLI export commands (`--export json\|csv\|md --out <file>`) for scheduled IT audits and scripts without opening a browser. |

---

## How SysLoom Compares

A factual, feature-level overview comparing **SysLoom** against widely used commercial PC utility tools across core categories:

| Tool | Primary Focus | License | Cost | Bundled Utilities | Local-Only / Ads |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **SysLoom (OSS)** | Diagnostics, telemetry, maintenance & security audit | MIT Open Source | Free | All-in-one suite | No ads, zero telemetry (`127.0.0.1`) |
| **CCleaner Pro** | Disk cleaning & system optimization | Proprietary | Paid / Subscription | Multi-tool cleaner | Varies by tier; upsells on free tier |
| **AIDA64 Extreme** | Deep hardware info & benchmarking | Proprietary | Paid license | Diagnostics & benchmarks | Commercial desktop license |
| **TreeSize Pro** | Disk space analysis & reporting | Proprietary | Paid license | Single-purpose (storage) | Commercial desktop license |
| **Revo Uninstaller Pro** | Program uninstallation & leftover cleanup | Proprietary | Paid license | Single-purpose (uninstall) | Paid; limited free tier |
| **GlassWire** | Network monitoring & firewall alerts | Proprietary | Paid / Subscription | Single-purpose (network) | Optional account/cloud; freemium limits |

*Product names are trademarks of their respective owners and are listed solely for factual, feature-level comparison.*

---

## Download & Install

No Node.js installation or terminal setup is required to run the desktop app:

> **Latest Release:** Download directly from **[GitHub Releases](https://github.com/Alfart18/SysLoom/releases/latest)** (see [CHANGELOG.md](./CHANGELOG.md) for what's new in v2.6.0).

| Platform | Packages | Notes |
| :--- | :--- | :--- |
| **Windows (x64)** | `SysLoom-Setup-x.x.x.exe` · `SysLoom-Portable-x.x.x.exe` | NSIS installer (Start Menu & Desktop shortcuts, supports silent `/S`) or standalone portable build |
| **Linux (x64)** | `SysLoom-x.x.x.AppImage` | Executable AppImage; mark executable (`chmod +x`) and launch |
| **macOS (arm64 / x64)** | `SysLoom-x.x.x.dmg` | Drag SysLoom to Applications |

### WinGet (Windows Package Manager)

```powershell
# Ready / pending winget-pkgs submission — use GitHub Releases above until merged
winget install Alfart18.SysLoom
```

Deploying across a fleet? Read the **[IT Admin Guide](./docs/FOR-IT-ADMINS.md)** for silent installs, SHA256 verification, and scheduled inventory exports.

---

## Run from Source / Developer Mode

### Prerequisites
- **Node.js 18+** (Node.js 20+ recommended)
- **Windows 10/11** for full native support (Registry, WMI, Winget, Windows Update, System Tray), or **Linux / macOS** for core diagnostics, Web UI, CLI, live telemetry, and Mini-HUD.

### Install & Run

```bash
# 1. Clone the repository
git clone https://github.com/Alfart18/SysLoom.git
cd SysLoom

# 2. Install dependencies (backend + frontend + Electron) and build the Web UI
npm run install:all
npm run build:web

# 3. Launch as a native desktop app (Electron)
npm run desktop:dev

# Or start the unified Web UI + API server (auto-opens browser & finds a free port if 3000 is taken)
npm start
```

### Build Installers Locally

```bash
npm run desktop:build
```

Generated installers and binaries are written to the `release/` directory.

---

## CLI & Export Commands

```bash
# Launch Electron desktop app (includes Mini-HUD Ctrl+Shift+S and Live System Tray)
npm run desktop:dev

# Build desktop installer(s) locally
npm run desktop:build

# Start unified server (Web UI + API + live SSE telemetry + auto-open browser)
npm start

# Start headless on a custom port without opening a browser
node bin/sysloom.js --web --port 4000 --no-open

# Open the interactive terminal menu (CLI)
npm run cli

# Export full system reports directly from the terminal
npm run export:csv
npm run export:json
npm run export:md

# Export to an explicit file path (ideal for scripts & scheduled tasks)
node bin/sysloom.js --export json --out C:\Reports\sysloom-inventory.json

# Hot-reload development mode (in two separate terminals)
npm run dev:api   # Express backend at http://127.0.0.1:3000
npm run dev:web   # Vite frontend at http://localhost:5173 (proxied to /api)
```

---

## Architecture

```text
SysLoom/
├── bin/
│   └── sysloom.js                 # Unified entry point (--web, --cli, --export, --out)
├── build/
│   └── icon.png                   # Desktop & System Tray application icon
├── cli/
│   └── menu.js                    # Interactive console menu
├── desktop/
│   ├── main.js                    # Electron main process (window, Mini-HUD Ctrl+Shift+S, Live Tray, embedded server)
│   └── preload.js                 # Secure contextBridge preload script
├── docs/
│   ├── index.html                 # GitHub Pages landing site (sober Light/Dark UI)
│   ├── styles.css                 # Landing site styles
│   ├── FOR-IT-ADMINS.md           # Enterprise/IT deployment, CLI automation & security guide
│   ├── media/                     # README banner & animated demo GIF
│   ├── readme/                    # Translated READMEs (pt-BR, zh-CN, fr, de)
│   └── screenshots/               # Dashboard, Storage Analyzer & Security Center screenshots (v2.5.0)
├── server/
│   ├── index.js                   # Express server (REST API, SSE, static UI, JSON 404 handler)
│   ├── routes/
│   │   └── api.js                 # REST routes (/api/*), SSE (/api/live), and legacy /DS/* aliases
│   └── services/
│       ├── cache.js               # In-memory TTL cache + in-flight request deduplication
│       ├── systemService.js       # Hardware/OS collectors, spec card data, and SSE snapshots
│       ├── processService.js      # Protected process stop/restart and open port inspection
│       ├── programsService.js     # Installed app inventory and validated uninstaller launcher
│       ├── startupService.js      # Reversible user startup entry manager
│       ├── cleanerService.js      # Allowlisted temporary file & package cache cleaner
│       ├── diskAnalyzerService.js # Large files scanner and safe Explorer reveal service
│       ├── driversService.js      # WMI driver audit, Winget upgrades, and Windows tool shortcuts
│       ├── healthService.js       # 0-100 Health Score engine and historical snapshot storage
│       ├── doctorService.js       # 1-Click PC Doctor audit & safe fix engine (Before vs. After)
│       ├── securityService.js     # Security Center: Defender status, Authenticode/SHA-256 inspector & port audit (v2.5.0)
│       ├── reportService.js       # Printable PDF/HTML, CSV, JSON, and Markdown report generator
│       └── updateService.js       # GitHub Releases version check service
└── web/                           # React 18 + Vite frontend (Sober Light & Dark · EN/ES)
    └── src/
        ├── components/            # Sidebar layout, Mini-HUD, DonutGauge, LiveChart, Skeletons, Modals
        ├── hooks/                 # useApiData, useLiveMetrics (EventSource SSE)
        ├── i18n/
        │   └── LanguageContext.jsx # Live English / Spanish translation context
        ├── pages/                 # Dashboard, Doctor, SecurityCenter (v2.5.0), HardwareDetail, LiveMonitor, Programs, Drivers, Startup, Cleaner, Health
        └── styles/theme.css       # Sober technical Light & Dark design tokens
```

---

## REST API & SSE Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Service status and current SysLoom version |
| `GET` | `/api/update-check` | Checks GitHub Releases for a newer SysLoom version |
| `GET` | `/api/spec-card` | Generates a formatted Markdown hardware & OS Spec Card |
| `GET` | `/api/live` | Real-time SSE stream of CPU, RAM, Network RX/TX, and Top Processes |
| `GET` | `/api/sistema` · `/procesador` · `/placa` · `/bios` · `/ram` · `/disco` · `/graficos` · `/red` · `/wifi` · `/usb` | Detailed hardware & OS diagnostics (supports `?refresh=true`) |
| `GET` | `/api/puertos` | Listening TCP/UDP ports and active network connections |
| `POST` | `/api/procesos/kill` · `/api/procesos/restart` | Stops or restarts a process by `pid` (critical processes protected) |
| `GET` | `/api/programas/installed` · `/api/programas/runtimes` | Installed OS applications and detected developer runtimes |
| `POST` | `/api/programas/uninstall` | Launches the official uninstaller via server-validated opaque `id` |
| `GET` / `POST` | `/api/startup` · `/api/startup/toggle` | Lists and toggles user startup applications |
| `GET` / `POST` | `/api/cleaner/scan` · `/api/cleaner/clean` | Scans and cleans allowlisted safe cache/temp categories |
| `GET` | `/api/cleaner/large-files` | Scans drives/user directories for the largest files |
| `POST` | `/api/cleaner/reveal` | Safely reveals a validated scanned file in the native file explorer |
| `GET` / `POST` | `/api/drivers` · `/drivers/updates` · `/drivers/upgrade` · `/drivers/open-tool` | WMI driver audit, Winget upgrades, and Windows system tool launchers |
| `GET` | `/api/doctor/audit` | Runs the 1-Click PC Doctor audit and returns actionable safe fixes with baseline metrics |
| `POST` | `/api/doctor/fix` | Executes selected allowlisted PC Doctor fixes and returns a Before vs. After comparison |
| `GET` | `/api/security/status` | Windows Defender real-time status, firewall profiles, signature freshness, and threat history |
| `GET` | `/api/security/audit` | Audits processes in user-writable folders (`%TEMP%`, `Downloads`, `Public`) and exposed listening ports (`0.0.0.0` / `::`) |
| `GET` | `/api/security/scan-state` | Returns current status/progress of Defender quick scans and signature updates |
| `POST` | `/api/security/quick-scan` | Triggers a native Windows Defender Quick Scan |
| `POST` | `/api/security/update-signatures` | Triggers a native Windows Defender signature update |
| `POST` | `/api/security/inspect` | Computes local SHA-256 and checks Authenticode signature for a validated executable (for hash-only VirusTotal lookup) |
| `POST` | `/api/security/open-defender` | Opens Windows Security / Defender directly on the host machine |
| `GET` / `POST` / `DELETE` | `/api/health-check` · `/api/snapshots` | Health Score computation and historical snapshot management |
| `GET` | `/api/report?format=pdf\|csv\|json\|md` | Generates a printable PDF or downloadable technical report |

> Legacy `/DS/*` route aliases remain supported for v1 compatibility. Unknown `/api/*` routes return structured JSON `404` responses.

---

## Security & Privacy

- **Local-Only by Default (`127.0.0.1`):** The embedded server binds exclusively to localhost and is never exposed to your network unless you explicitly set `HOST=0.0.0.0`.
- **Zero Telemetry & Zero Tracking:** All hardware inspection, process metrics, and snapshots remain strictly on your device. No analytics or diagnostic data ever leaves your machine. The Security Center's optional **VirusTotal lookup is hash-only (SHA-256)** and never uploads files.
- **No Custom Kernel Driver:** Security Center builds directly on native **Windows Defender** APIs and standard OS tooling—zero extra background agents or invasive kernel drivers.
- **Allowlisted Paths & Opaque Server IDs:** Program uninstallation, storage cleaning, PC Doctor fixes, large-file explorer reveal, startup toggling, and Winget upgrades all operate on **opaque IDs and server-side allowlists**—never arbitrary file paths or shell commands passed from the UI.
- **Critical Process Protection:** Essential kernel, OS, and SysLoom processes are automatically blocked from termination, and every destructive or state-changing action requires explicit user confirmation.

---

## Origin & Story

**SysLoom** began as a trio of independent repositories—`Datos_DS_Consola`, `API_Datos_DS`, and `React_DS_Datos`—built by **Arnold Alfaro ([@Alfart18](https://github.com/Alfart18))** during his first steps in the tech industry at **DSCont**.

That early project marked an important personal milestone and foundational learning chapter. Today, those three pieces live unified in this repository and have evolved into **SysLoom**: an independent, community-friendly **Open Source** suite completely modernized in architecture, performance, safety, and user experience.

---

## Contributing & License

Contributions, bug reports, translations, and feature ideas are welcome! Please read [CONTRIBUTING.md](./CONTRIBUTING.md) before opening a pull request, and check [CHANGELOG.md](./CHANGELOG.md) for release history.

Released under the **[MIT License](./LICENSE)**.
