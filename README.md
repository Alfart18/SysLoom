<div align="center">

# SysLoom

**Suite Open Source todo-en-uno de diagnóstico de hardware/software, telemetría en tiempo real, control de procesos y puertos, auditoría de drivers y mantenimiento seguro del sistema.**

[![License: MIT](https://img.shields.io/badge/License-MIT-3b82f6?style=for-the-badge)](./LICENSE)
[![Windows Installer](https://img.shields.io/badge/Windows-Instalador_.exe-0ea5e9?style=for-the-badge&logo=windows&logoColor=white)](https://github.com/Alfart18/SysLoom/releases/latest)
[![Electron](https://img.shields.io/badge/Desktop-Electron-47848f?style=for-the-badge&logo=electron&logoColor=white)](https://www.electronjs.org/)
[![React + Vite](https://img.shields.io/badge/UI-React%20%2B%20Vite-6366f1?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![CI](https://img.shields.io/github/actions/workflow/status/Alfart18/SysLoom/ci.yml?style=for-the-badge&label=CI)](./.github/workflows/ci.yml)

**Aplicación de Escritorio (Windows .exe) · Web UI (Claro & Oscuro) · API REST + SSE · CLI Interactivo**

</div>

---

## Características principales

| Módulo | Qué incluye |
| :--- | :--- |
| **Dashboard & Telemetría en Vivo** | Gráficas en tiempo real (SSE) de CPU, RAM y tráfico de red (RX/TX), ficha del equipo, anillo de estado en vivo, buscador global y cambio de tema **Claro / Oscuro**. |
| **12 Módulos de Diagnóstico Rápido** | Procesador, Memoria RAM (resumen + módulos físicos), Almacenamiento (SSD/HDD + particiones), Placa Madre, Gráficos (GPU + monitores), BIOS/UEFI, USB, Sistema Operativo, Red y Wi-Fi, con caché inteligente TTL en memoria. |
| **Procesos y Puertos Abiertos** | Carga por hilo de CPU, tabla de procesos activos con acciones seguras para **Detener** o **Reiniciar** aplicaciones, y auditor de **puertos TCP/UDP en escucha** para liberar puertos ocupados (`3000`, `5432`, `8080`, etc.). |
| **Gestor de Programas** | Lista las aplicaciones reales instaladas en el sistema (búsqueda, orden por tamaño/fecha) con botón **Desinstalar seguro** que lanza el asistente oficial del programa tras confirmación, más pestaña de **Entornos de Desarrollo** (Node, Git, Docker, Python, Java, etc.). |
| **Controladores y Actualizaciones** | Inventario de controladores firmados (WMI) con alertas de drivers antiguos (+3 años), buscador de actualizaciones vía **Winget** con actualización en 1 clic, y accesos directos a **Windows Update (Drivers opcionales)** y **Administrador de Dispositivos**. |
| **Gestor de Aplicaciones de Inicio** | Visualiza qué apps arrancan con el sistema y permite habilitar/deshabilitar entradas de usuario de forma 100% reversible. |
| **Limpiador Seguro de Espacio** | Analiza y limpia únicamente ubicaciones seguras predefinidas (`%TEMP%`, cachés de `npm`, `pip`, `Yarn` y Papelera) omitiendo archivos en uso sin errores. |
| **Salud del Equipo, Snapshots y Reportes** | **Health Score (0–100)** con alertas reales (RAM, particiones, S.M.A.R.T., temperatura, arranque, batería), **Snapshots históricos** comparables lado a lado y exportación en **PDF (imprimible)**, **CSV (Excel)**, **JSON** y **Markdown**. |
| **Modo Consola (CLI)** | Menú interactivo en terminal y exportación directa de reportes sin abrir el navegador. |

---

## Descarga e Instalación (Recomendado para PC)

No necesitas instalar Node.js ni usar la consola para utilizar SysLoom en tu PC:

1. Ve a la pestaña **[Releases de GitHub](https://github.com/Alfart18/SysLoom/releases/latest)**.
2. Descarga la versión que prefieras para Windows (64-bit):
   - **`SysLoom-Setup-x.x.x.exe`** — Instalador completo con acceso directo en el Escritorio y Menú Inicio.
   - **`SysLoom-Portable-x.x.x.exe`** — Versión portátil lista para ejecutar sin instalar.
3. Abre **SysLoom** y disfruta del diagnóstico en vivo en una ventana nativa de escritorio.

---

## Modo Desarrollador / Consola (Desde el código fuente)

### Requisitos
- **Node.js 18+** (recomendado 20 o superior)
- Windows 10/11 (soporte completo incluyendo Registro, WMI, Winget y Windows Update), Linux o macOS (soporte de diagnóstico y telemetría)

### Instalación y ejecución

```bash
# 1. Clonar el repositorio
git clone https://github.com/Alfart18/SysLoom.git
cd SysLoom

# 2. Instalar dependencias (backend + frontend + Electron) y compilar la interfaz web
npm run install:all
npm run build:web

# 3. Abrir como aplicación de escritorio (Electron)
npm run desktop:dev

# O iniciar el servidor web + API (abre el navegador automáticamente y busca un puerto libre si el 3000 está ocupado)
npm start
```

### Generar instalador de Windows (.exe) localmente

```bash
npm run desktop:build
```

Los instaladores (`SysLoom-Setup-*.exe` y `SysLoom-Portable-*.exe`) se generarán en la carpeta `release/`.

---

## Comandos disponibles

```bash
# Abrir aplicación de escritorio (Electron)
npm run desktop:dev

# Compilar instalador .exe y versión portable para Windows
npm run desktop:build

# Iniciar servidor unificado (Web UI + API + Telemetría en vivo + apertura automática de navegador)
npm start

# Iniciar sin abrir el navegador o en un puerto específico
node bin/sysloom.js --web --port 4000 --no-open

# Abrir menú interactivo en consola (CLI)
npm run cli

# Exportar reportes completos directo desde terminal
npm run export:csv
npm run export:json
npm run export:md

# Modo desarrollo (en dos terminales separadas)
npm run dev:api   # Backend Express en http://127.0.0.1:3000
npm run dev:web   # Frontend Vite en http://localhost:5173 (con proxy a /api)
```

---

## Arquitectura del proyecto

```text
SysLoom/
├── bin/
│   └── sysloom.js              # Punto de entrada unificado (--web, --cli, --export)
├── build/
│   └── icon.png                # Icono de la aplicación de escritorio
├── cli/
│   └── menu.js                 # Menú interactivo en consola
├── desktop/
│   ├── main.js                 # Proceso principal Electron (ventana nativa + servidor embebido)
│   └── preload.js              # Bridge seguro entre Electron y la interfaz web
├── server/
│   ├── index.js                # Servidor Express (API + SSE + Frontend estático)
│   ├── routes/
│   │   └── api.js              # Rutas REST (/api/*), SSE (/api/live) y compatibilidad /DS/*
│   └── services/
│       ├── cache.js            # Caché TTL en memoria + deduplicación de consultas
│       ├── systemService.js    # Recolectores optimizados de hardware/SO y snapshot SSE
│       ├── processService.js   # Control seguro de procesos (detener/reiniciar) y puertos
│       ├── programsService.js  # Inventario de apps instaladas y lanzador seguro de desinstalación
│       ├── startupService.js   # Gestor reversible de aplicaciones de inicio
│       ├── cleanerService.js   # Escáner y limpiador seguro de temporales y cachés
│       ├── driversService.js   # Auditoría WMI de drivers, Winget y herramientas de Windows
│       ├── healthService.js    # Health Score y gestión de snapshots comparables
│       └── reportService.js    # Generador de reportes PDF/HTML, CSV, JSON y Markdown
└── web/                        # Frontend React 18 + Vite (Modo Claro & Oscuro)
    └── src/
        ├── components/         # Layout con Sidebar, DonutGauge, LiveChart, Skeletons, Modals
        ├── hooks/              # useApiData, useLiveMetrics (EventSource SSE)
        ├── pages/              # Dashboard, HardwareDetail, LiveMonitor, Programs, Drivers, Startup, Cleaner, Health
        └── styles/theme.css    # Sistema de diseño claro/oscuro
```

---

## Endpoints principales de la API

| Método | Ruta | Descripción |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Estado y versión del servicio |
| `GET` | `/api/live` | Stream SSE de CPU, RAM, Red y Top Procesos en tiempo real |
| `GET` | `/api/sistema` · `/procesador` · `/placa` · `/bios` · `/ram` · `/disco` · `/graficos` · `/red` · `/wifi` · `/usb` | Diagnóstico detallado (acepta `?refresh=true`) |
| `GET` | `/api/puertos` | Puertos TCP/UDP en escucha y conexiones activas |
| `POST` | `/api/procesos/kill` · `/api/procesos/restart` | Detiene o reinicia un proceso por `pid` (procesos críticos protegidos) |
| `GET` | `/api/programas/installed` · `/api/programas/runtimes` | Aplicaciones instaladas en el SO y runtimes de desarrollo |
| `POST` | `/api/programas/uninstall` | Abre el desinstalador oficial por `id` validado en servidor |
| `GET` / `POST` | `/api/startup` · `/api/startup/toggle` | Lista y habilita/deshabilita apps de inicio de usuario |
| `GET` / `POST` | `/api/cleaner/scan` · `/api/cleaner/clean` | Escanea y limpia categorías seguras de caché/temp |
| `GET` / `POST` | `/api/drivers` · `/drivers/updates` · `/drivers/upgrade` · `/drivers/open-tool` | Auditoría de controladores, actualizaciones Winget y herramientas de Windows |
| `GET` / `POST` / `DELETE` | `/api/health-check` · `/api/snapshots` | Health Score y gestión de snapshots históricos |
| `GET` | `/api/report?format=pdf\|csv\|json\|md` | Reporte técnico imprimible a PDF o descargable |

> Se mantienen también los alias heredados bajo `/DS/*` por compatibilidad con la v1.

---

## Seguridad y privacidad

- **Acceso local por defecto (`127.0.0.1`):** El servidor no se expone a la red salvo configuración explícita (`HOST=0.0.0.0`).
- **Sin ejecución arbitraria desde el cliente:** Tanto la desinstalación de programas como el limpiador, el gestor de inicio y las actualizaciones de Winget utilizan **IDs opacos y listas blancas validadas en servidor**, nunca rutas ni comandos enviados por el navegador.
- **Protección de procesos críticos:** Se bloquea automáticamente la detención de procesos esenciales del kernel y del propio SysLoom, y toda acción sensible solicita confirmación explícita.

---

## Historia y Origen

**SysLoom** nació originalmente como un conjunto de tres repositorios independientes —`Datos_DS_Consola`, `API_Datos_DS` y `React_DS_Datos`— creados por **Arnold Alfaro ([@Alfart18](https://github.com/Alfart18))** durante sus primeros pasos en el mundo laboral tecnológico en **DSCont**.

Aquel primer proyecto representa un hito muy especial y una gran etapa de aprendizaje profesional. Hoy evoluciona, se unifica en este repositorio y renace como **SysLoom**: un proyecto **Open Source** independiente, abierto a la comunidad y completamente modernizado en arquitectura, rendimiento y experiencia de usuario.

---

## Contribuir y Licencia

Las contribuciones son bienvenidas. Consulta [CONTRIBUTING.md](./CONTRIBUTING.md) para conocer cómo participar.

Distribuido bajo licencia **[MIT](./LICENSE)**.
