<div align="center">

<img src="../../docs/media/banner-en.png" alt="SysLoom — Lokale PC-Diagnose & Telemetrie-Suite" width="100%">

# SysLoom

**All-in-One Open-Source-Suite für PC-Diagnose, Live-Telemetrie, schwebendes Mini-HUD, PC Doctor, Prozess- & Port-Steuerung und sichere Speicheranalyse.**

[English](../../README.md) · [Español](../../README.es.md) · [Português (BR)](./README.pt-BR.md) · [简体中文](./README.zh-CN.md) · [Français](./README.fr.md) · **Deutsch**

[![Lizenz: MIT](https://img.shields.io/badge/Lizenz-MIT-0f172a?style=for-the-badge)](../../LICENSE)
[![Release](https://img.shields.io/github/v/release/Alfart18/SysLoom?style=for-the-badge&label=Release&color=1e3a8a&labelColor=0f172a)](https://github.com/Alfart18/SysLoom/releases/latest)
[![Downloads](https://img.shields.io/github/downloads/Alfart18/SysLoom/total?style=for-the-badge&label=Downloads&color=334155&labelColor=0f172a)](https://github.com/Alfart18/SysLoom/releases)
[![Plattformen](https://img.shields.io/badge/Platforms-Windows%20%7C%20Linux%20%7C%20macOS-475569?style=for-the-badge&labelColor=0f172a)](https://github.com/Alfart18/SysLoom/releases/latest)
[![CI](https://img.shields.io/github/actions/workflow/status/Alfart18/SysLoom/ci.yml?style=for-the-badge&label=CI&color=1e3a8a&labelColor=0f172a)](../../.github/workflows/ci.yml)

**Native Desktop-App (`.exe` · `.AppImage` · `.dmg`) · Web-UI (Hell & Dunkel · EN/ES) · REST API + SSE · Interaktive CLI**

[Website](https://alfart18.github.io/SysLoom/) · [Aktuelles Release](https://github.com/Alfart18/SysLoom/releases/latest) · [IT-Admin-Leitfaden](../../docs/FOR-IT-ADMINS.md) · [Changelog](../../CHANGELOG.md)

</div>

---

## Live in Aktion

<p align="center">
  <img src="../../docs/media/demo-en.gif" alt="SysLoom v2.4.0 Demo" width="100%">
  <br />
  <sub><strong>SysLoom v2.4.0</strong> — Live-Telemetrie, schwebendes Mini-HUD (<code>Ctrl+Shift+S</code>), 1-Klick PC Doctor und Speicheranalyse</sub>
</p>

<p align="center">
  <img src="../../docs/screenshots/dashboard-light.png" alt="SysLoom Dashboard — Heller Modus" width="100%" />
  <br />
  <sub><strong>Heller Modus</strong> — Sachliches Technik-Dashboard mit Live-SSE-Telemetrie und 1-Klick Markdown-Spec-Card</sub>
</p>

<table>
  <tr>
    <td width="50%" align="center">
      <img src="../../docs/screenshots/dashboard-dark.png" alt="SysLoom Dashboard — Dunkler Modus" width="100%" />
      <br />
      <sub><strong>Dunkler Modus</strong> — Kontrastreiche Telemetrie-Oberfläche</sub>
    </td>
    <td width="50%" align="center">
      <img src="../../docs/screenshots/storage-analyzer.png" alt="Sicherer Cleaner & Analyse großer Dateien" width="100%" />
      <br />
      <sub><strong>Speicher-Suite</strong> — Sicherer Cleaner &amp; Analyse großer Dateien</sub>
    </td>
  </tr>
</table>

---

## Neu in v2.4.0

- **Schwebendes Mini-HUD (`Ctrl+Shift+S`):** Kompaktes Always-on-Top-Panel für Live-CPU/RAM, **Top-Prozesse**, 1-Klick-Freigabe **offener Ports** und **Spec MD kopieren** — ohne das Hauptfenster zu öffnen.
- **Live System-Tray:** Echtzeit-CPU/RAM-Tooltip und Schnellaktionen direkt in der Taskleiste.
- **1-Klick PC Doctor:** Geführter Systemcheck und sichere Optimierung mit echtem **Vorher-Nachher-Vergleich**.
- **Plattformübergreifende Builds:** Offizielle CI-Matrix für **Windows** (`.exe` Setup & Portable), **Linux** (`.AppImage`) und **macOS** (`.dmg`).
- **Bereit für IT-Abteilungen:** Stille NSIS-Installation, automatisierte CLI-Inventarexporte, SHA256-Prüfung und WinGet-Manifest — siehe **[IT-Admin-Leitfaden](../../docs/FOR-IT-ADMINS.md)**.
- **Globale Dokumentation:** Sachliche Landingpage auf **[GitHub Pages](https://alfart18.github.io/SysLoom/)** und READMEs in 6 Sprachen.

---

## Warum SysLoom?

- **100 % Lokal & Privat:** Läuft ausschließlich auf `127.0.0.1` — kein Tracking, keine Werbung, keine externe Telemetrie.
- **Eine sachliche native App:** Ersetzt zahlreiche Einzelwerkzeuge durch eine schnelle, ablenkungsfreie Oberfläche.
- **1-Klick Markdown-Spec-Card:** Kopiert eine saubere Hardware- & OS-Zusammenfassung für GitHub-Issues oder Support-Tickets.
- **Sicherer Cleaner & Große Dateien:** Bereinigt ausschließlich freigegebene Cache-Verzeichnisse (`%TEMP%`, `npm`, `pip`, `Yarn`, Papierkorb) und zeigt große Dateien sicher im Explorer.
- **Für Entwickler & IT-Teams:** Gibt belegte TCP/UDP-Ports (`3000`, `5432`, `8080`) frei, prüft WMI-Treiber, aktualisiert Pakete per **Winget** und lässt sich über **CLI**, **REST API** und **SSE** automatisieren.

---

## Kernfunktionen

| Modul | Inhalt |
| :--- | :--- |
| **Dashboard & Live-Telemetrie** | Echtzeit-SSE-Diagramme (CPU, RAM, Netzwerk RX/TX), Markdown-Spec-Card, globale Suche, Update-Prüfung, **Hell / Dunkel**. |
| **Mini-HUD & Live-Tray** | Globaler Shortcut **`Ctrl+Shift+S`** für das Mini-HUD sowie System-Tray mit Live-CPU/RAM und Schnellaktionen. |
| **1-Klick PC Doctor** | Geführte Prüfung (`GET /api/doctor/audit`) und sichere Allowlist-Optimierungen (`POST /api/doctor/fix`) mit **Vorher/Nachher**-Vergleich. |
| **12 Diagnose-Module** | CPU, RAM (inkl. DIMM-Module), Speicher (SSD/HDD + Partitionen), Mainboard, GPU + Monitore, BIOS/UEFI, USB, OS, Netzwerk und WLAN. |
| **Prozesse & Offene Ports** | Sicheres Beenden/Neustarten von Prozessen (Systemprozesse geschützt) und Freigabe belegter TCP/UDP-Ports. |
| **Programme & Treiber** | Installierte Apps & Dev-Runtimes, WMI-Treiber-Audit und **Winget**-Updates. |
| **Speicher & Gesundheit** | Allowlist-Cleaner, Analyse großer Dateien, reversibler Autostart-Manager, **Health Score (0–100)**, Snapshots und PDF/CSV/JSON/MD-Exporte. |

---

## Download & Installation

Direkt über **[GitHub Releases](https://github.com/Alfart18/SysLoom/releases/latest)** herunterladen:

| Plattform | Pakete | Hinweise |
| :--- | :--- | :--- |
| **Windows (x64)** | `SysLoom-Setup-x.x.x.exe` · `SysLoom-Portable-x.x.x.exe` | NSIS-Installer (unterstützt `/S` für stille Installation) oder portabel |
| **Linux (x64)** | `SysLoom-x.x.x.AppImage` | Ausführbar machen (`chmod +x`) und starten |
| **macOS (arm64 / x64)** | `SysLoom-x.x.x.dmg` | In den Programme-Ordner ziehen |

```powershell
# WinGet (bereit / Einreichung bei winget-pkgs ausstehend)
winget install Alfart18.SysLoom
```

---

## Aus dem Quellcode starten

```bash
git clone https://github.com/Alfart18/SysLoom.git
cd SysLoom
npm run install:all
npm run build:web

# Desktop-App (Electron)
npm run desktop:dev

# Oder kombinierter Server (Web-UI + API)
npm start

# Headless-CLI-Export
node bin/sysloom.js --export json --out inventory.json
```

---

## Sicherheit & Datenschutz

- **Standardmäßig nur localhost (`127.0.0.1`)** — nur bei explizitem `HOST=0.0.0.0` im Netzwerk erreichbar.
- **Keine externe Telemetrie** — alle Daten bleiben strikt auf Ihrem Gerät.
- **Allowlists & opake Server-IDs** — Bereinigung, Deinstallation, PC Doctor und Winget verwenden serverseitig geprüfte IDs statt beliebiger Pfade.

---

## Entstehungsgeschichte

**SysLoom** entstand ursprünglich aus drei eigenständigen Repositories — `Datos_DS_Consola`, `API_Datos_DS` und `React_DS_Datos` — erstellt von **Arnold Alfaro ([@Alfart18](https://github.com/Alfart18))** während seiner ersten Schritte in der Tech-Branche bei **DSCont**. Heute sind sie in dieser modernen, unabhängigen **Open-Source**-Suite vereint.

---

## Mitwirken & Lizenz

Beiträge sind herzlich willkommen! Siehe [CONTRIBUTING.md](../../CONTRIBUTING.md) und [CHANGELOG.md](../../CHANGELOG.md).

Veröffentlicht unter der **[MIT-Lizenz](../../LICENSE)**.
