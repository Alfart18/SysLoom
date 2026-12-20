# SysLoom Next-Gen Polyglot Architecture Roadmap

SysLoom currently ships as a production-ready **hybrid desktop + web + CLI suite** (`Electron + React/Vite + Node.js/Express + PowerShell`). Windows installers (`Setup` and `Portable`) are ~82 MB because Electron bundles Chromium.

This document maps which future capabilities genuinely benefit from **other languages & native toolchains** — and which stay best in TypeScript/JavaScript.

---

## Target Architecture (v3.x)

| Layer | Recommended Tech | Why |
| :--- | :--- | :--- |
| **Desktop Shell & System Tray** | **Rust + Tauri v2** (WebView2 on Windows) | Drops installer size from **~82 MB → ~10–15 MB** and cuts idle RAM significantly while reusing **100% of `web/src` (React + Vite)** unchanged. |
| **Fast Disk & Hash Engine** | **Rust** (`jwalk`, `sha2`, `sysinfo`) | 10–30× faster recursive Large Files scans and multi-threaded SHA-256 hashing than Node single-threaded streams. |
| **Deep Windows Sensors / ETW** | **C# / .NET** helper or Windows Native APIs | Direct access to hardware temperatures, fan speeds, NVMe SMART health, and Event Tracing for Windows (ETW) without spawning PowerShell subprocesses. |
| **UI & Design System** | **React 18 + Vite** (existing) | Fast iteration, sober Light/Dark design tokens, bilingual EN/ES i18n, shared across Desktop & browser. |
| **Optional Anomaly Detection** | **Python** sidecar (CLI/opt-in) | Statistical baseline & drift detection on exported JSON snapshots (`snapshots/`), kept optional so core downloads remain tiny. |

---

## Phased Migration Plan

1. **Phase 1 — Ship & Stabilize (`v2.5.x`, Current):**
   - Electron + `512×512` `icon.png` + multi-size `icon.ico`.
   - Automated cross-platform CI (`Windows .exe`, `Linux .AppImage`, `macOS .dmg`) with `--publish never` + centralized `softprops/action-gh-release`.
   - WinGet manifest generator (`scripts/winget-manifest.ps1`).
2. **Phase 2 — Native Rust Core / Tauri v2 Shell (`v3.0`):**
   - Initialize `src-tauri/` pointing `frontendDist` to `../web/dist`.
   - Implement `sysinfo` live telemetry + global hotkey (`Ctrl+Shift+S`) + tray tooltip + `jwalk` Large Files Analyzer + native `sha2` hashing in Rust.
   - Keep Windows Defender & Winget wrappers via `tokio::process::Command` (no shell interpolation, opaque IDs preserved).
3. **Phase 3 — Code Signing & Auto-Update:**
   - Sign Windows installers (SignPath Foundation free OSS signing or EV cert) to eliminate SmartScreen warnings.
   - Enable signed in-app auto-updates via Tauri Updater plugin.

---

## Local Prerequisites for Building Native Targets

- **Rust / Tauri v2:** `winget install Rustlang.Rustup` + Visual Studio C++ Build Tools (WebView2 is built into Windows 11).
- **.NET Helper (optional):** `winget install Microsoft.DotNet.SDK.8`.
- **Current Machine:** Node.js v24 + PowerShell 5.1 (Electron builds run cleanly locally and on GitHub Actions).
