<div align="center">

<img src="../../docs/media/banner-en.png" alt="SysLoom — Suíte Local de Diagnóstico e Telemetria de PC" width="100%">

# SysLoom

**Suíte Open Source completa de diagnóstico de PC, telemetria em tempo real, Mini-HUD flutuante, PC Doctor, controle de processos e portas e gestão segura de armazenamento.**

[English](../../README.md) · [Español](../../README.es.md) · **Português (BR)** · [简体中文](./README.zh-CN.md) · [Français](./README.fr.md) · [Deutsch](./README.de.md)

[![Licença: MIT](https://img.shields.io/badge/Licen%C3%A7a-MIT-0f172a?style=for-the-badge)](../../LICENSE)
[![Versão](https://img.shields.io/github/v/release/Alfart18/SysLoom?style=for-the-badge&label=Release&color=1e3a8a&labelColor=0f172a)](https://github.com/Alfart18/SysLoom/releases/latest)
[![Downloads](https://img.shields.io/github/downloads/Alfart18/SysLoom/total?style=for-the-badge&label=Downloads&color=334155&labelColor=0f172a)](https://github.com/Alfart18/SysLoom/releases)
[![Plataformas](https://img.shields.io/badge/Plataformas-Windows%20%7C%20Linux%20%7C%20macOS-475569?style=for-the-badge&labelColor=0f172a)](https://github.com/Alfart18/SysLoom/releases/latest)
[![CI](https://img.shields.io/github/actions/workflow/status/Alfart18/SysLoom/ci.yml?style=for-the-badge&label=CI&color=1e3a8a&labelColor=0f172a)](../../.github/workflows/ci.yml)

**App Desktop (`.exe` · `.AppImage` · `.dmg`) · Web UI (Claro & Escuro · EN/ES) · API REST + SSE · CLI Interativa**

[Site](https://alfart18.github.io/SysLoom/) · [Última Versão](https://github.com/Alfart18/SysLoom/releases/latest) · [Guia para Admins de TI](../../docs/FOR-IT-ADMINS.md) · [Changelog](../../CHANGELOG.md)

</div>

---

## Veja em Ação

<p align="center">
  <img src="../../docs/media/demo-en.gif" alt="Demonstração do SysLoom v2.4.0" width="100%">
  <br />
  <sub><strong>SysLoom v2.4.0</strong> — Telemetria ao vivo, Mini-HUD flutuante (<code>Ctrl+Shift+S</code>), PC Doctor em 1 clique e Analisador de Armazenamento</sub>
</p>

<p align="center">
  <img src="../../docs/screenshots/dashboard-light.png" alt="Dashboard do SysLoom — Modo Claro" width="100%" />
  <br />
  <sub><strong>Modo Claro</strong> — Painel técnico limpo com telemetria SSE ao vivo e cartão Spec Card em Markdown em 1 clique</sub>
</p>

<table>
  <tr>
    <td width="50%" align="center">
      <img src="../../docs/screenshots/dashboard-dark.png" alt="Dashboard do SysLoom — Modo Escuro" width="100%" />
      <br />
      <sub><strong>Modo Escuro</strong> — Interface de telemetria de alto contraste</sub>
    </td>
    <td width="50%" align="center">
      <img src="../../docs/screenshots/storage-analyzer.png" alt="Limpador Seguro e Analisador de Arquivos Grandes" width="100%" />
      <br />
      <sub><strong>Armazenamento</strong> — Limpador Seguro e Analisador de Arquivos Grandes</sub>
    </td>
  </tr>
</table>

---

## Novidades na v2.4.0

- **Mini-HUD Flutuante (`Ctrl+Shift+S`):** Painel compacto sempre visível (*always-on-top*) com CPU/RAM ao vivo, **Principais Processos**, liberação de **Portas Abertas** em 1 clique e **Copiar Spec MD** sem precisar abrir a janela principal.
- **Bandeja do Sistema (Tray) ao Vivo:** Dica de ferramenta (tooltip) com CPU/RAM em tempo real e ações rápidas diretamente na barra de tarefas.
- **PC Doctor em 1 Clique:** Verificação guiada e otimização segura com comparação real **Antes vs. Depois**.
- **Builds Multiplataforma:** Matriz CI oficial gerando **Windows** (`.exe` Setup e Portable), **Linux** (`.AppImage`) e **macOS** (`.dmg`).
- **Pronto para Equipes de TI:** Instalação silenciosa NSIS, exportação automatizada via CLI, verificação SHA256 e manifesto WinGet preparado — veja o **[Guia para Admins de TI](../../docs/FOR-IT-ADMINS.md)**.
- **Documentação Global:** Landing page sobria no **[GitHub Pages](https://alfart18.github.io/SysLoom/)** e READMEs em 6 idiomas.

---

## Por que usar o SysLoom?

- **100% Local e Privado:** Executa exclusivamente em `127.0.0.1`, sem rastreamento, sem anúncios e sem telemetria enviada para fora do seu computador.
- **Uma Única App Nativa e Sóbria:** Substitui diversas ferramentas dispersas por um único espaço de trabalho rápido e livre de distrações.
- **Cartão Spec Card em Markdown (1 Clique):** Copie um resumo técnico limpo de hardware e SO para colar em issues do GitHub ou chamados de suporte.
- **Limpador Seguro e Arquivos Grandes:** Libere espaço apenas em caches permitidos (`%TEMP%`, `npm`, `pip`, `Yarn`, Lixeira) e encontre arquivos pesados com abertura segura no Explorador.
- **Feito para Desenvolvedores e Equipes de TI:** Libere portas TCP/UDP ocupadas (`3000`, `5432`, `8080`), audite drivers via WMI, atualize pacotes com **Winget** e automatize via **CLI**, **API REST** e **SSE**.

---

## Principais Recursos

| Módulo | Recursos |
| :--- | :--- |
| **Dashboard e Telemetria ao Vivo** | Gráficos SSE em tempo real (CPU, RAM, rede RX/TX), Spec Card em Markdown, busca global, verificador de atualizações, interface **EN / ES** e tema **Claro / Escuro**. |
| **Mini-HUD e Tray ao Vivo** | Atalho global **`Ctrl+Shift+S`** para abrir o Mini-HUD compacto + bandeja do sistema com CPU/RAM em tempo real e ações rápidas. |
| **PC Doctor em 1 Clique** | Auditoria guiada (`GET /api/doctor/audit`) e correções seguras em lista branca (`POST /api/doctor/fix`) com comparativo **Antes vs. Depois**. |
| **12 Módulos de Diagnóstico** | CPU, RAM (resumo + pentes DIMM), Armazenamento (SSD/HDD + partições), Placa-mãe, GPU + monitores, BIOS/UEFI, USB, SO, Rede e Wi-Fi. |
| **Processos e Portas Abertas** | Encerrar ou reiniciar processos com proteção de processos críticos do SO e liberar portas TCP/UDP ocupadas em 1 clique. |
| **Programas e Drivers** | Inventário de apps instalados e runtimes de desenvolvimento, auditoria WMI de drivers e atualizações via **Winget**. |
| **Limpeza Segura e Saúde** | Limpador em lista branca, Analisador de Arquivos Grandes, Gerenciador de Inicialização reversível, **Health Score (0–100)**, Snapshots históricos e relatórios em PDF/CSV/JSON/MD. |

---

## Download e Instalação

Baixe diretamente em **[GitHub Releases](https://github.com/Alfart18/SysLoom/releases/latest)**:

| Plataforma | Pacotes | Observações |
| :--- | :--- | :--- |
| **Windows (x64)** | `SysLoom-Setup-x.x.x.exe` · `SysLoom-Portable-x.x.x.exe` | Instalador NSIS (suporta `/S` silencioso) ou executável portátil |
| **Linux (x64)** | `SysLoom-x.x.x.AppImage` | Execute `chmod +x` e abra |
| **macOS (arm64 / x64)** | `SysLoom-x.x.x.dmg` | Arraste o SysLoom para Aplicativos |

```powershell
# WinGet (pronto / aguardando envio ao winget-pkgs)
winget install Alfart18.SysLoom
```

---

## Executar a partir do Código-Fonte

```bash
git clone https://github.com/Alfart18/SysLoom.git
cd SysLoom
npm run install:all
npm run build:web

# App desktop (Electron)
npm run desktop:dev

# Ou servidor unificado (Web UI + API)
npm start

# Exportação headless via CLI
node bin/sysloom.js --export json --out inventory.json
```

---

## Segurança e Privacidade

- **Localhost por padrão (`127.0.0.1`)** — nunca exposto à rede, salvo configuração explícita (`HOST=0.0.0.0`).
- **Zero telemetria externa** — todos os dados permanecem estritamente no seu dispositivo.
- **Listas brancas e IDs opacos** — limpeza, desinstalação, correções do PC Doctor e atualizações Winget nunca executam caminhos arbitrários vindos da UI.

---

## Origem e História

O **SysLoom** nasceu como um trio de repositórios independentes — `Datos_DS_Consola`, `API_Datos_DS` e `React_DS_Datos` — criados por **Arnold Alfaro ([@Alfart18](https://github.com/Alfart18))** durante seus primeiros passos na área de tecnologia na **DSCont**. Hoje, eles evoluíram e se unificaram nesta suíte **Open Source** independente e moderna.

---

## Contribuir e Licença

Contribuições são bem-vindas! Leia o [CONTRIBUTING.md](../../CONTRIBUTING.md) e o [CHANGELOG.md](../../CHANGELOG.md).

Distribuído sob a **[Licença MIT](../../LICENSE)**.
