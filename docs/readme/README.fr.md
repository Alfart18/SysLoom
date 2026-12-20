<div align="center">

<img src="../../docs/media/banner-en.png" alt="SysLoom — Suite locale de diagnostic PC et de télémétrie" width="100%">

# SysLoom

**Suite Open Source tout-en-un de diagnostic PC, télémétrie en temps réel, Mini-HUD flottant, PC Doctor, contrôle des processus et ports, et gestion sécurisée du stockage.**

[English](../../README.md) · [Español](../../README.es.md) · [Português (BR)](./README.pt-BR.md) · [简体中文](./README.zh-CN.md) · **Français** · [Deutsch](./README.de.md)

[![Licence: MIT](https://img.shields.io/badge/Licence-MIT-0f172a?style=for-the-badge)](../../LICENSE)
[![Version](https://img.shields.io/github/v/release/Alfart18/SysLoom?style=for-the-badge&label=Release&color=1e3a8a&labelColor=0f172a)](https://github.com/Alfart18/SysLoom/releases/latest)
[![Téléchargements](https://img.shields.io/github/downloads/Alfart18/SysLoom/total?style=for-the-badge&label=Downloads&color=334155&labelColor=0f172a)](https://github.com/Alfart18/SysLoom/releases)
[![Plateformes](https://img.shields.io/badge/Platforms-Windows%20%7C%20Linux%20%7C%20macOS-475569?style=for-the-badge&labelColor=0f172a)](https://github.com/Alfart18/SysLoom/releases/latest)
[![CI](https://img.shields.io/github/actions/workflow/status/Alfart18/SysLoom/ci.yml?style=for-the-badge&label=CI&color=1e3a8a&labelColor=0f172a)](../../.github/workflows/ci.yml)

**Application Desktop (`.exe` · `.AppImage` · `.dmg`) · Interface Web (Clair & Sombre · EN/ES) · API REST + SSE · CLI Interactive**

[Site Web](https://alfart18.github.io/SysLoom/) · [Dernière Version](https://github.com/Alfart18/SysLoom/releases/latest) · [Guide Admin IT](../../docs/FOR-IT-ADMINS.md) · [Changelog](../../CHANGELOG.md)

</div>

---

## Aperçu en action

<p align="center">
  <img src="../../docs/media/demo-en.gif" alt="Démo SysLoom v2.4.0" width="100%">
  <br />
  <sub><strong>SysLoom v2.4.0</strong> — Télémétrie en direct, Mini-HUD flottant (<code>Ctrl+Shift+S</code>), PC Doctor en 1 clic et Analyseur de Stockage</sub>
</p>

<p align="center">
  <img src="../../docs/screenshots/dashboard-light.png" alt="Tableau de bord SysLoom — Mode Clair" width="100%" />
  <br />
  <sub><strong>Mode Clair</strong> — Interface technique épurée avec télémétrie SSE en direct et fiche Spec Card Markdown en 1 clic</sub>
</p>

<table>
  <tr>
    <td width="50%" align="center">
      <img src="../../docs/screenshots/dashboard-dark.png" alt="Tableau de bord SysLoom — Mode Sombre" width="100%" />
      <br />
      <sub><strong>Mode Sombre</strong> — Interface de télémétrie à fort contraste</sub>
    </td>
    <td width="50%" align="center">
      <img src="../../docs/screenshots/storage-analyzer.png" alt="Nettoyeur sécurisé et analyseur de fichiers volumineux" width="100%" />
      <br />
      <sub><strong>Stockage</strong> — Nettoyeur sécurisé et analyseur de fichiers volumineux</sub>
    </td>
  </tr>
</table>

---

## Nouveautés de la v2.4.0

- **Mini-HUD flottant (`Ctrl+Shift+S`) :** Panneau compact toujours au premier plan affichant le CPU/RAM en direct, les **Top Processus**, la libération des **Ports Ouverts** en 1 clic et **Copier Spec MD** sans ouvrir la fenêtre principale.
- **Zone de notification (Tray) en direct :** Info-bulle CPU/RAM en temps réel et actions rapides depuis la barre des tâches.
- **PC Doctor en 1 clic :** Bilan guidé et optimisation sécurisée avec comparaison réelle **Avant vs. Après**.
- **Builds multiplateformes :** Matrice CI officielle pour **Windows** (`.exe` Setup & Portable), **Linux** (`.AppImage`) et **macOS** (`.dmg`).
- **Prêt pour les équipes IT :** Installation silencieuse NSIS, export d'inventaire CLI automatisé, vérification SHA256 et manifeste WinGet prêt — voir le **[Guide Admin IT](../../docs/FOR-IT-ADMINS.md)**.
- **Documentation internationale :** Site vitrine sobre sur **[GitHub Pages](https://alfart18.github.io/SysLoom/)** et READMEs en 6 langues.

---

## Pourquoi SysLoom ?

- **100 % Local & Privé :** Fonctionne strictement sur `127.0.0.1`, sans traçage, sans publicité et sans aucune télémétrie envoyée vers l'extérieur.
- **Une seule application sobre :** Remplace des dizaines d'utilitaires dispersés par un espace de travail rapide et sans distraction.
- **Spec Card Markdown en 1 clic :** Copiez un résumé propre de votre matériel et OS pour vos issues GitHub ou demandes de support.
- **Nettoyage sûr & fichiers volumineux :** Libère uniquement des caches autorisés (`%TEMP%`, `npm`, `pip`, `Yarn`, Corbeille) et localise les fichiers lourds dans l'explorateur.
- **Pensé pour les développeurs et l'IT :** Libérez les ports TCP/UDP occupés (`3000`, `5432`, `8080`), auditez les pilotes WMI, mettez à jour avec **Winget** et automatisez via **CLI**, **API REST** et **SSE**.

---

## Fonctionnalités principales

| Module | Contenu |
| :--- | :--- |
| **Dashboard & Télémétrie** | Graphiques SSE temps réel (CPU, RAM, réseau RX/TX), Spec Card Markdown, recherche globale, vérificateur de mises à jour, thèmes **Clair / Sombre**. |
| **Mini-HUD & Tray en direct** | Raccourci global **`Ctrl+Shift+S`** pour le Mini-HUD compact + icône système avec CPU/RAM temps réel et actions rapides. |
| **PC Doctor en 1 clic** | Audit guidé (`GET /api/doctor/audit`) et corrections sûres sur liste blanche (`POST /api/doctor/fix`) avec comparaison **Avant / Après**. |
| **12 modules de diagnostic** | CPU, RAM (résumé + barrettes DIMM), Stockage (SSD/HDD + partitions), Carte mère, GPU + écrans, BIOS/UEFI, USB, OS, Réseau et Wi-Fi. |
| **Processus & Ports ouverts** | Arrêt/redémarrage sécurisé des processus (processus critiques protégés) et libération en 1 clic des ports TCP/UDP. |
| **Programmes & Pilotes** | Inventaire des logiciels et runtimes dev, audit des pilotes WMI et mises à jour **Winget**. |
| **Stockage & Santé** | Nettoyeur sur liste blanche, analyseur de fichiers volumineux, gestionnaire de démarrage réversible, **Score de Santé (0–100)**, Snapshots et rapports PDF/CSV/JSON/MD. |

---

## Téléchargement et Installation

Téléchargez depuis **[GitHub Releases](https://github.com/Alfart18/SysLoom/releases/latest)** :

| Plateforme | Paquets | Remarques |
| :--- | :--- | :--- |
| **Windows (x64)** | `SysLoom-Setup-x.x.x.exe` · `SysLoom-Portable-x.x.x.exe` | Installateur NSIS (supporte `/S` silencieux) ou version portable |
| **Linux (x64)** | `SysLoom-x.x.x.AppImage` | Rendez exécutable (`chmod +x`) et lancez |
| **macOS (arm64 / x64)** | `SysLoom-x.x.x.dmg` | Glissez SysLoom dans Applications |

```powershell
# WinGet (prêt / en attente de soumission sur winget-pkgs)
winget install Alfart18.SysLoom
```

---

## Exécuter depuis les sources

```bash
git clone https://github.com/Alfart18/SysLoom.git
cd SysLoom
npm run install:all
npm run build:web

# Application desktop (Electron)
npm run desktop:dev

# Ou serveur unifié (Web UI + API)
npm start

# Export headless via CLI
node bin/sysloom.js --export json --out inventory.json
```

---

## Sécurité et Confidentialité

- **Localhost par défaut (`127.0.0.1`)** — jamais exposé sur le réseau sauf configuration explicite (`HOST=0.0.0.0`).
- **Zéro télémétrie externe** — toutes vos données restent strictement sur votre machine.
- **Listes blanches et ID opaques** — nettoyage, désinstallation, PC Doctor et Winget valident chaque action côté serveur.

---

## Origine et Histoire

**SysLoom** est né de trois dépôts indépendants — `Datos_DS_Consola`, `API_Datos_DS` et `React_DS_Datos` — créés par **Arnold Alfaro ([@Alfart18](https://github.com/Alfart18))** lors de ses premiers pas dans la tech chez **DSCont**. Aujourd'hui, ils forment une suite **Open Source** unifiée, moderne et indépendante.

---

## Contribuer et Licence

Les contributions sont les bienvenues ! Consultez [CONTRIBUTING.md](../../CONTRIBUTING.md) et [CHANGELOG.md](../../CHANGELOG.md).

Publié sous **[licence MIT](../../LICENSE)**.
