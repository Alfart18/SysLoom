<div align="center">

<img src="../../docs/media/banner-en.png" alt="SysLoom — 本地 PC 诊断与实时遥测套件" width="100%">

# SysLoom

**一体化开源 PC 诊断、实时遥测、悬浮 Mini-HUD、PC Doctor 一键体检优化、进程与端口管理及安全存储清理套件。**

[English](../../README.md) · [Español](../../README.es.md) · [Português (BR)](./README.pt-BR.md) · **简体中文** · [Français](./README.fr.md) · [Deutsch](./README.de.md)

[![许可证: MIT](https://img.shields.io/badge/%E8%AE%B8%E5%8F%AF%E8%AF%81-MIT-0f172a?style=for-the-badge)](../../LICENSE)
[![最新版本](https://img.shields.io/github/v/release/Alfart18/SysLoom?style=for-the-badge&label=Release&color=1e3a8a&labelColor=0f172a)](https://github.com/Alfart18/SysLoom/releases/latest)
[![下载量](https://img.shields.io/github/downloads/Alfart18/SysLoom/total?style=for-the-badge&label=Downloads&color=334155&labelColor=0f172a)](https://github.com/Alfart18/SysLoom/releases)
[![支持平台](https://img.shields.io/badge/Platforms-Windows%20%7C%20Linux%20%7C%20macOS-475569?style=for-the-badge&labelColor=0f172a)](https://github.com/Alfart18/SysLoom/releases/latest)
[![CI](https://img.shields.io/github/actions/workflow/status/Alfart18/SysLoom/ci.yml?style=for-the-badge&label=CI&color=1e3a8a&labelColor=0f172a)](../../.github/workflows/ci.yml)

**原生桌面应用 (`.exe` · `.AppImage` · `.dmg`) · Web 界面 (浅色/深色 · EN/ES) · REST API + SSE · 交互式 CLI**

[官方网站](https://alfart18.github.io/SysLoom/) · [最新版本下载](https://github.com/Alfart18/SysLoom/releases/latest) · [IT 管理员指南](../../docs/FOR-IT-ADMINS.md) · [更新日志](../../CHANGELOG.md)

</div>

---

## 演示预览

<p align="center">
  <img src="../../docs/media/demo-en.gif" alt="SysLoom v2.4.0 演示" width="100%">
  <br />
  <sub><strong>SysLoom v2.4.0</strong> — 实时遥测、悬浮 Mini-HUD（<code>Ctrl+Shift+S</code>）、一键 PC Doctor 与安全存储分析</sub>
</p>

<p align="center">
  <img src="../../docs/screenshots/dashboard-light.png" alt="SysLoom 仪表盘 — 浅色模式" width="100%" />
  <br />
  <sub><strong>浅色模式</strong> — 清爽克制的技术仪表盘，支持 SSE 实时遥测与一键复制 Markdown 配置卡</sub>
</p>

<table>
  <tr>
    <td width="50%" align="center">
      <img src="../../docs/screenshots/dashboard-dark.png" alt="SysLoom 仪表盘 — 深色模式" width="100%" />
      <br />
      <sub><strong>深色模式</strong> — 高对比度遥测界面</sub>
    </td>
    <td width="50%" align="center">
      <img src="../../docs/screenshots/storage-analyzer.png" alt="SysLoom 安全清理与大文件分析器" width="100%" />
      <br />
      <sub><strong>存储套件</strong> — 安全清理与大文件分析器</sub>
    </td>
  </tr>
</table>

---

## v2.4.0 新特性

- **悬浮 Mini-HUD（`Ctrl+Shift+S`）：** 全局快捷键随时唤出置顶迷你遥测面板，无需打开主窗口即可查看 **Top 进程**、一键释放占用 **端口** 以及 **复制 Spec MD**。
- **实时系统托盘：** 在任务栏悬停提示中实时显示 CPU / 内存占用，并提供快捷操作菜单。
- **一键 PC Doctor：** 引导式体检与安全优化流程，提供真实的 **优化前 vs. 优化后** 数据对比。
- **跨平台桌面构建：** 官方 CI 矩阵自动产出 **Windows**（`.exe` 安装版与便携版）、**Linux**（`.AppImage`）和 **macOS**（`.dmg`）。
- **面向 IT 团队就绪：** 支持静默 NSIS 部署、CLI 自动化盘点导出、SHA256 校验与 WinGet 清单生成，详见 **[IT 管理员指南](../../docs/FOR-IT-ADMINS.md)**。
- **全球化文档与站点：** 上线 **[GitHub Pages](https://alfart18.github.io/SysLoom/)** 官方展示页与 6 种语言 README。

---

## 为什么选择 SysLoom？

- **100% 本地与隐私安全：** 默认仅监听 `127.0.0.1`，无广告、无跟踪、无任何外部遥测上传。
- **一体化原生工具：** 将硬件检测、端口释放、启动项管理、缓存清理与驱动审计整合为一个清爽快速的应用。
- **一键 Markdown 配置卡：** 复制整洁的硬件与系统摘要，方便直接粘贴到 GitHub Issue 或技术支持工单。
- **安全清理与大文件定位：** 仅清理白名单缓存目录（`%TEMP%`、`npm`、`pip`、`Yarn`、回收站），并可安全在资源管理器中定位大文件。
- **为开发者与运维打造：** 快速释放 `3000`、`5432`、`8080` 等被占用端口，审计 WMI 驱动，一键触发 **Winget** 升级，或通过 **CLI**、**REST API**、**SSE** 自动化集成。

---

## 核心功能

| 模块 | 包含内容 |
| :--- | :--- |
| **仪表盘与实时遥测** | SSE 实时 CPU/RAM/网络吞吐（RX/TX）图表、Markdown 配置卡、全局搜索、版本更新检查、浅色/深色主题。 |
| **Mini-HUD 与实时托盘** | 全局快捷键 **`Ctrl+Shift+S`** 呼出置顶 Mini-HUD，系统托盘实时展示 CPU/RAM 与快捷操作。 |
| **一键 PC Doctor** | 引导式体检（`GET /api/doctor/audit`）与白名单安全修复（`POST /api/doctor/fix`），附带 **Before vs. After** 对比。 |
| **12 项快速诊断模块** | 覆盖 CPU、内存（含 DIMM 物理条）、存储（SSD/HDD 与分区）、主板、显卡与显示器、BIOS/UEFI、USB、系统、网络与 Wi-Fi。 |
| **进程与端口控制** | 安全终止/重启进程（自动保护关键系统进程），审计并一键释放被占用的 TCP/UDP 监听端口。 |
| **程序与驱动更新** | 已安装应用列表与安全卸载、开发运行时检测、WMI 驱动审计与 **Winget** 一键升级。 |
| **安全清理与健康评分** | 白名单缓存清理、大文件分析器、可逆启动项管理、**0–100 健康评分**、历史快照对比以及 PDF/CSV/JSON/MD 报告导出。 |

---

## 下载与安装

前往 **[GitHub Releases](https://github.com/Alfart18/SysLoom/releases/latest)** 直接下载：

| 平台 | 安装包 | 说明 |
| :--- | :--- | :--- |
| **Windows (x64)** | `SysLoom-Setup-x.x.x.exe` · `SysLoom-Portable-x.x.x.exe` | NSIS 安装包（支持 `/S` 静默安装）或免安装便携版 |
| **Linux (x64)** | `SysLoom-x.x.x.AppImage` | 赋予执行权限（`chmod +x`）即可运行 |
| **macOS (arm64 / x64)** | `SysLoom-x.x.x.dmg` | 拖入“应用程序”文件夹即可使用 |

```powershell
# WinGet（已就绪 / 等待提交至 winget-pkgs）
winget install Alfart18.SysLoom
```

---

## 从源码运行

```bash
git clone https://github.com/Alfart18/SysLoom.git
cd SysLoom
npm run install:all
npm run build:web

# 启动 Electron 桌面端
npm run desktop:dev

# 或启动一体化 Web UI + API 服务
npm start

# 通过 CLI 导出系统盘点报告
node bin/sysloom.js --export json --out inventory.json
```

---

## 安全与隐私

- **默认仅限本机（`127.0.0.1`）：** 除非显式设置 `HOST=0.0.0.0`，否则不会对外暴露网络端口。
- **零外部遥测：** 所有硬件检测、指标和快照均仅保存在本地设备上。
- **白名单路径与不透明 ID：** 清理、卸载、PC Doctor 修复和 Winget 升级均由服务端白名单校验，不接受任意路径或命令。

---

## 起源故事

**SysLoom** 最初起源于 **Arnold Alfaro（[@Alfart18](https://github.com/Alfart18)）** 在 **DSCont** 迈出技术行业第一步时开发的三个独立仓库：`Datos_DS_Consola`、`API_Datos_DS` 与 `React_DS_Datos`。如今，这三个项目已统一整合为现代化的独立开源套件 **SysLoom**。

---

## 参与贡献与许可证

欢迎提交 Issue、PR 或翻译改进！请参阅 [CONTRIBUTING.md](../../CONTRIBUTING.md) 与 [CHANGELOG.md](../../CHANGELOG.md)。

本项目基于 **[MIT 许可证](../../LICENSE)** 开源。
