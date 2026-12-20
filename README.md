<div align="center">

# SysLoom

**All-in-One Open-Source PC Diagnostics, Live Telemetry, Process & Port Control, Driver Audit, and Safe Storage Suite.**

**English** · [Español](./README.es.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-0f172a?style=for-the-badge)](./LICENSE)
[![Windows Installer](https://img.shields.io/badge/Windows-Installer_.exe-1e3a8a?style=for-the-badge&logo=windows&logoColor=white)](https://github.com/Alfart18/SysLoom/releases/latest)
[![Electron](https://img.shields.io/badge/Desktop-Electron-334155?style=for-the-badge&logo=electron&logoColor=white)](https://www.electronjs.org/)
[![React + Vite](https://img.shields.io/badge/UI-React%20%2B%20Vite-475569?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![CI](https://img.shields.io/github/actions/workflow/status/Alfart18/SysLoom/ci.yml?style=for-the-badge&label=CI&labelColor=0f172a)](./.github/workflows/ci.yml)

**Native Desktop App (Windows .exe) · Web UI (Light & Dark · EN/ES) · REST API + SSE · Interactive CLI**

</div>

---

## Preview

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
</table>

---

## Why SysLoom?

- **100% Local & Private:** Runs strictly on `127.0.0.1` with zero tracking, zero ads, and zero background telemetry phoning home.
- **One Sober Native App:** Replaces a dozen scattered utilities (hardware spec viewers, port checkers, startup editors, cache cleaners, and update scanners) with a single fast, distraction-free workspace.
- **Native Desktop & System Tray:** Runs as a lightweight Electron app with System Tray support so you can keep live diagnostics a single click away without cluttering your taskbar.
- **1-Click Markdown Spec Card:** Copy a clean, formatted Markdown hardware & OS summary directly to your clipboard—ready to paste into GitHub issues, bug reports, or tech support threads.
- **Safe Storage & Large Files Analyzer:** Reclaim space safely from allowlisted caches (`%TEMP%`, `npm`, `pip`, `Yarn`, Recycle Bin) and pinpoint oversized files with safe reveal-in-Explorer.
- **Built for Developers & Power Users:** Inspect and free occupied TCP/UDP ports (`3000`, `5432`, `8080`), audit signed WMI drivers, trigger 1-click **Winget** updates, switch between **English & Spanish** live, or script against the **CLI**, **REST API**, and **SSE** stream.

---

## Core Features

| Module | What's Included |
| :--- | :--- |
| **Dashboard & Live Telemetry** | Real-time SSE charts for CPU, RAM, and network throughput (RX/TX), system overview card, **1-click Copy Markdown Spec Card**, global search, **Update Checker**, **EN / ES bilingual UI**, and a sober technical **Light / Dark** theme. |
| **Desktop App & System Tray** | Native Windows desktop experience powered by Electron with **System Tray** minimize/restore, embedded local server with automatic free-port selection, and zero Node.js prerequisite. |
| **12 Fast Diagnostic Modules** | Deep inspection of CPU, RAM (summary + physical DIMMs), Storage (SSD/HDD + partitions), Motherboard, Graphics (GPU + displays), BIOS/UEFI, USB, OS, Network, and Wi-Fi backed by an in-memory TTL cache. |
| **Process & Open Port Control** | Per-thread CPU load, active process table with safe **Stop** and **Restart** actions (critical OS processes protected), and a **listening TCP/UDP port auditor** to identify and free occupied dev ports (`3000`, `5432`, `8080`, etc.). |
| **Programs & Dev Runtimes** | Lists real installed OS applications (search, sort by size/date) with a **safe uninstall launcher** that invokes the official uninstaller after confirmation, plus a **Dev Runtimes** tab (Node, Git, Docker, Python, Java, etc.). |
| **Drivers & Winget Updates** | Signed driver inventory via WMI with stale-driver alerts (>3 years), **Winget** package update scanner with 1-click upgrades, and quick shortcuts to **Windows Update (Optional Drivers)** and **Device Manager**. |
| **Startup App Manager** | Inspects applications configured to run at login and lets you enable/disable user startup entries in a 100% reversible way. |
| **Safe Cleaner & Large Files Analyzer** | Scans and cleans strictly allowlisted safe locations (`%TEMP%`, `npm`, `pip`, `Yarn`, Recycle Bin) while skipping locked files gracefully, paired with a **Large Files Analyzer** to locate heavy files and reveal them safely in File Explorer. |
| **Health Score, Snapshots & Reports** | **0–100 Health Score** with actionable checks (RAM, disk space, S.M.A.R.T., temperatures, startup load, battery), comparable historical **Snapshots**, and export to **Printable PDF**, **CSV (Excel)**, **JSON**, and **Markdown**. |
| **Interactive CLI & Automation** | Full terminal menu and headless CLI export commands for quick audits and scripts without opening a browser. |

---

## Download & Install (Windows `.exe` / Portable)

No Node.js installation or terminal setup is required to run SysLoom on Windows:

> **Latest Release:** Download directly from **[GitHub Releases](https://github.com/Alfart18/SysLoom/releases/latest)** (see [CHANGELOG.md](./CHANGELOG.md) for what's new in v2.3.0).

Choose your preferred 64-bit Windows build:
- **`SysLoom-Setup-x.x.x.exe`** — Standard NSIS installer with Start Menu and Desktop shortcuts.
- **`SysLoom-Portable-x.x.x.exe`** — Standalone portable executable; run immediately with no installation.

Launch **SysLoom** and monitor your machine in a fast native desktop window with System Tray integration.

---

## Run from Source / Developer Mode

### Prerequisites
- **Node.js 18+** (Node.js 20+ recommended)
- **Windows 10/11** for full native support (Registry, WMI, Winget, Windows Update, System Tray), or **Linux / macOS** for core diagnostics, Web UI, CLI, and live telemetry.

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

### Build Windows Installers Locally

```bash
npm run desktop:build
```

Both `SysLoom-Setup-*.exe` and `SysLoom-Portable-*.exe` will be generated in the `release/` directory.

---

## CLI & Export Commands

```bash
# Launch Electron desktop app
npm run desktop:dev

# Build Windows NSIS installer (.exe) and Portable executable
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

# Hot-reload development mode (in two separate terminals)
npm run dev:api   # Express backend at http://127.0.0.1:3000
npm run dev:web   # Vite frontend at http://localhost:5173 (proxied to /api)
```

---

## Architecture

```text
SysLoom/
├── bin/
│   └── sysloom.js                 # Unified entry point (--web, --cli, --export)
├── build/
│   └── icon.png                   # Desktop & System Tray application icon
├── cli/
│   └── menu.js                    # Interactive console menu
├── desktop/
│   ├── main.js                    # Electron main process (native window, System Tray, embedded server)
│   └── preload.js                 # Secure contextBridge preload script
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
│       ├── reportService.js       # Printable PDF/HTML, CSV, JSON, and Markdown report generator
│       └── updateService.js       # GitHub Releases version check service
└── web/                           # React 18 + Vite frontend (Sober Light & Dark · EN/ES)
    └── src/
        ├── components/            # Sidebar layout, DonutGauge, LiveChart, Skeletons, Modals
        ├── hooks/                 # useApiData, useLiveMetrics (EventSource SSE)
        ├── i18n/
        │   └── LanguageContext.jsx # Live English / Spanish translation context
        ├── pages/                 # Dashboard, HardwareDetail, LiveMonitor, Programs, Drivers, Startup, Cleaner, Health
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
| `GET` / `POST` / `DELETE` | `/api/health-check` · `/api/snapshots` | Health Score computation and historical snapshot management |
| `GET` | `/api/report?format=pdf\|csv\|json\|md` | Generates a printable PDF or downloadable technical report |

> Legacy `/DS/*` route aliases remain supported for v1 compatibility. Unknown `/api/*` routes return structured JSON `404` responses.

---

## Security & Privacy

- **Local-Only by Default (`127.0.0.1`):** The embedded server binds exclusively to localhost and is never exposed to your network unless you explicitly set `HOST=0.0.0.0`.
- **Zero Telemetry & Zero Tracking:** All hardware inspection, process metrics, and snapshots remain strictly on your device. No analytics or diagnostic data ever leaves your machine.
- **Allowlisted Paths & Opaque Server IDs:** Program uninstallation, storage cleaning, large-file explorer reveal, startup toggling, and Winget upgrades all operate on **opaque IDs and server-side allowlists**—never arbitrary file paths or shell commands passed from the UI.
- **Critical Process Protection:** Essential kernel, OS, and SysLoom processes are automatically blocked from termination, and every destructive or state-changing action requires explicit user confirmation.

---

## Origin & Story

**SysLoom** began as a trio of independent repositories—`Datos_DS_Consola`, `API_Datos_DS`, and `React_DS_Datos`—built by **Arnold Alfaro ([@Alfart18](https://github.com/Alfart18))** during his first steps in the tech industry at **DSCont**.

That early project marked an important personal milestone and foundational learning chapter. Today, those three pieces live unified in this repository and have evolved into **SysLoom**: an independent, community-friendly **Open Source** suite completely modernized in architecture, performance, safety, and user experience.

---

## Contributing & License

Contributions, bug reports, and feature ideas are welcome! Please read [CONTRIBUTING.md](./CONTRIBUTING.md) before opening a pull request, and check [CHANGELOG.md](./CHANGELOG.md) for release history.

Released under the **[MIT License](./LICENSE)**.
