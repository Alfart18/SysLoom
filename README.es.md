<div align="center">

# SysLoom

**Suite Open Source todo-en-uno de diagnóstico de PC, telemetría en tiempo real, control de procesos y puertos, auditoría de drivers y gestión segura de almacenamiento.**

[English](./README.md) · **Español**

[![Licencia: MIT](https://img.shields.io/badge/Licencia-MIT-0f172a?style=for-the-badge)](./LICENSE)
[![Instalador Windows](https://img.shields.io/badge/Windows-Instalador_.exe-1e3a8a?style=for-the-badge&logo=windows&logoColor=white)](https://github.com/Alfart18/SysLoom/releases/latest)
[![Electron](https://img.shields.io/badge/Escritorio-Electron-334155?style=for-the-badge&logo=electron&logoColor=white)](https://www.electronjs.org/)
[![React + Vite](https://img.shields.io/badge/UI-React%20%2B%20Vite-475569?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![CI](https://img.shields.io/github/actions/workflow/status/Alfart18/SysLoom/ci.yml?style=for-the-badge&label=CI&labelColor=0f172a)](./.github/workflows/ci.yml)

**Aplicación de Escritorio (Windows .exe) · Web UI (Claro & Oscuro · EN/ES) · API REST + SSE · CLI Interactivo**

</div>

---

## Vista previa

<p align="center">
  <img src="docs/screenshots/dashboard-light.png" alt="Dashboard de SysLoom — Modo Claro (Interfaz Técnica Limpia)" width="100%" />
  <br />
  <sub><strong>Modo Claro</strong> — Dashboard técnico limpio con telemetría SSE en vivo, anillo de salud y tarjeta Spec Card en Markdown en 1 clic</sub>
</p>

<table>
  <tr>
    <td width="50%" align="center">
      <img src="docs/screenshots/dashboard-dark.png" alt="Dashboard de SysLoom — Modo Oscuro (Telemetría de Alto Contraste)" width="100%" />
      <br />
      <sub><strong>Modo Oscuro</strong> — Interfaz de telemetría de alto contraste</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/screenshots/storage-analyzer.png" alt="Limpiador Seguro y Analizador de Archivos Grandes de SysLoom" width="100%" />
      <br />
      <sub><strong>Suite de Almacenamiento</strong> — Limpiador Seguro y Analizador de Archivos Grandes</sub>
    </td>
  </tr>
</table>

---

## ¿Por qué SysLoom?

- **100% Local y Privado:** Se ejecuta estrictamente en `127.0.0.1`, sin rastreo, sin anuncios y sin telemetría oculta enviada a servidores externos.
- **Una Sola App Nativa y Sobria:** Reemplaza decenas de utilidades dispersas (visores de hardware, auditores de puertos, gestores de inicio, limpiadores de caché y buscadores de actualizaciones) con una interfaz rápida y libre de distracciones.
- **Escritorio Nativo con Bandeja del Sistema (System Tray):** Funciona como aplicación ligera en Electron con soporte para minimizar a la bandeja del sistema y acceder al diagnóstico en un clic sin saturar la barra de tareas.
- **Tarjeta Spec Card en Markdown en 1 Clic:** Copia al portapapeles un resumen técnico limpio en Markdown con tu hardware y sistema operativo, listo para pegar en issues de GitHub, reportes de bugs o soporte técnico.
- **Limpiador Seguro y Analizador de Archivos Grandes:** Recupera espacio solo en cachés seguras predefinidas (`%TEMP%`, `npm`, `pip`, `Yarn`, Papelera) y detecta los archivos más pesados para abrir su ubicación de forma segura en el Explorador.
- **Pensado para Desarrolladores y Usuarios Avanzados:** Libera puertos TCP/UDP ocupados (`3000`, `5432`, `8080`), audita controladores firmados por WMI, actualiza paquetes con **Winget** en 1 clic, alterna en vivo entre **Español e Inglés** o automatiza mediante **CLI**, **API REST** y **SSE**.

---

## Características principales

| Módulo | Qué incluye |
| :--- | :--- |
| **Dashboard y Telemetría en Vivo** | Gráficas en tiempo real (SSE) de CPU, RAM y tráfico de red (RX/TX), ficha del equipo, botón **Copiar Spec Card en Markdown** en 1 clic, buscador global, **Verificador de Actualizaciones**, interfaz bilingüe **EN / ES** y tema técnico sobrio **Claro / Oscuro**. |
| **App de Escritorio y System Tray** | Experiencia nativa para Windows impulsada por Electron con **Bandeja del Sistema (System Tray)**, servidor local embebido con selección automática de puerto libre y sin necesidad de instalar Node.js. |
| **12 Módulos de Diagnóstico Rápido** | Inspección detallada de Procesador, Memoria RAM (resumen + módulos físicos), Almacenamiento (SSD/HDD + particiones), Placa Madre, Gráficos (GPU + monitores), BIOS/UEFI, USB, Sistema Operativo, Red y Wi-Fi respaldados por caché TTL en memoria. |
| **Procesos y Puertos Abiertos** | Carga por hilo de CPU, tabla de procesos activos con acciones seguras para **Detener** o **Reiniciar** aplicaciones (procesos críticos protegidos), y auditor de **puertos TCP/UDP en escucha** para liberar puertos ocupados (`3000`, `5432`, `8080`, etc.). |
| **Programas y Entornos de Desarrollo** | Lista las aplicaciones reales instaladas en el sistema (búsqueda, orden por tamaño/fecha) con botón **Desinstalar seguro** que lanza el asistente oficial tras confirmación, más pestaña de **Entornos de Desarrollo** (Node, Git, Docker, Python, Java, etc.). |
| **Controladores y Actualizaciones Winget** | Inventario de controladores firmados (WMI) con alertas de drivers antiguos (+3 años), buscador de actualizaciones vía **Winget** con actualización en 1 clic, y accesos directos a **Windows Update (Drivers opcionales)** y **Administrador de Dispositivos**. |
| **Gestor de Aplicaciones de Inicio** | Visualiza qué aplicaciones arrancan con el sistema y permite habilitar o deshabilitar entradas de usuario de forma 100% reversible. |
| **Limpiador Seguro y Archivos Grandes** | Escanea y limpia únicamente ubicaciones seguras en lista blanca (`%TEMP%`, `npm`, `pip`, `Yarn`, Papelera) omitiendo archivos en uso sin errores, junto con un **Analizador de Archivos Grandes** para ubicar archivos pesados y mostrarlos en el Explorador. |
| **Salud del Equipo, Snapshots y Reportes** | **Health Score (0–100)** con alertas reales (RAM, espacio en disco, S.M.A.R.T., temperatura, arranque, batería), **Snapshots históricos** comparables lado a lado y exportación en **PDF imprimible**, **CSV (Excel)**, **JSON** y **Markdown**. |
| **Modo Consola (CLI) y Automatización** | Menú interactivo en terminal y comandos de exportación directa de reportes sin abrir el navegador. |

---

## Descarga e Instalación (Windows `.exe` / Portable)

No necesitas instalar Node.js ni usar la consola para utilizar SysLoom en tu PC:

> **Última versión:** Descarga directamente desde **[Releases de GitHub](https://github.com/Alfart18/SysLoom/releases/latest)** (consulta [CHANGELOG.md](./CHANGELOG.md) para ver todas las novedades de v2.3.0).

Elige la versión de Windows (64-bit) que prefieras:
- **`SysLoom-Setup-x.x.x.exe`** — Instalador completo NSIS con accesos directos en el Escritorio y Menú Inicio.
- **`SysLoom-Portable-x.x.x.exe`** — Versión portátil lista para ejecutar al instante sin instalación.

Abre **SysLoom** y supervisa tu equipo desde una ventana nativa de escritorio con integración en la Bandeja del Sistema.

---

## Modo Desarrollador / Desde el código fuente

### Requisitos
- **Node.js 18+** (recomendado 20 o superior)
- **Windows 10/11** para soporte nativo completo (Registro, WMI, Winget, Windows Update y System Tray), o **Linux / macOS** para diagnóstico base, Web UI, CLI y telemetría en vivo.

### Instalación y ejecución

```bash
# 1. Clonar el repositorio
git clone https://github.com/Alfart18/SysLoom.git
cd SysLoom

# 2. Instalar dependencias (backend + frontend + Electron) y compilar la interfaz web
npm run install:all
npm run build:web

# 3. Abrir como aplicación de escritorio nativa (Electron)
npm run desktop:dev

# O iniciar el servidor unificado (Web UI + API; abre el navegador automáticamente y busca un puerto libre si el 3000 está ocupado)
npm start
```

### Generar instaladores de Windows (`.exe`) localmente

```bash
npm run desktop:build
```

Los instaladores (`SysLoom-Setup-*.exe` y `SysLoom-Portable-*.exe`) se generarán en la carpeta `release/`.

---

## Comandos CLI y Exportación

```bash
# Abrir aplicación de escritorio (Electron)
npm run desktop:dev

# Compilar instalador NSIS (.exe) y versión portable para Windows
npm run desktop:build

# Iniciar servidor unificado (Web UI + API + Telemetría SSE + apertura automática del navegador)
npm start

# Iniciar sin abrir el navegador o en un puerto específico
node bin/sysloom.js --web --port 4000 --no-open

# Abrir menú interactivo en consola (CLI)
npm run cli

# Exportar reportes completos directo desde la terminal
npm run export:csv
npm run export:json
npm run export:md

# Modo desarrollo con recarga en caliente (en dos terminales separadas)
npm run dev:api   # Backend Express en http://127.0.0.1:3000
npm run dev:web   # Frontend Vite en http://localhost:5173 (con proxy a /api)
```

---

## Arquitectura del proyecto

```text
SysLoom/
├── bin/
│   └── sysloom.js                 # Punto de entrada unificado (--web, --cli, --export)
├── build/
│   └── icon.png                   # Icono de la aplicación de escritorio y System Tray
├── cli/
│   └── menu.js                    # Menú interactivo en consola
├── desktop/
│   ├── main.js                    # Proceso principal Electron (ventana nativa, System Tray y servidor embebido)
│   └── preload.js                 # Bridge seguro (contextBridge) entre Electron y la interfaz web
├── server/
│   ├── index.js                   # Servidor Express (API REST, SSE, Frontend estático y manejador JSON 404)
│   ├── routes/
│   │   └── api.js                 # Rutas REST (/api/*), SSE (/api/live) y alias heredados /DS/*
│   └── services/
│       ├── cache.js               # Caché TTL en memoria + deduplicación de consultas en curso
│       ├── systemService.js       # Recolectores de hardware/SO, datos Spec Card y snapshots SSE
│       ├── processService.js      # Control protegido de procesos (detener/reiniciar) y puertos abiertos
│       ├── programsService.js     # Inventario de apps instaladas y lanzador validado de desinstalación
│       ├── startupService.js      # Gestor reversible de aplicaciones de inicio de usuario
│       ├── cleanerService.js      # Escáner y limpiador seguro de temporales y cachés en lista blanca
│       ├── diskAnalyzerService.js # Analizador de archivos grandes y apertura segura en el Explorador
│       ├── driversService.js      # Auditoría WMI de drivers, actualizaciones Winget y herramientas de Windows
│       ├── healthService.js       # Motor de Health Score (0-100) y gestión de snapshots históricos
│       ├── reportService.js       # Generador de reportes PDF/HTML imprimible, CSV, JSON y Markdown
│       └── updateService.js       # Verificador de nuevas versiones contra GitHub Releases
└── web/                           # Frontend React 18 + Vite (Tema Sobrio Claro/Oscuro · EN/ES)
    └── src/
        ├── components/            # Layout con Sidebar, DonutGauge, LiveChart, Skeletons y Modales
        ├── hooks/                 # useApiData, useLiveMetrics (EventSource SSE)
        ├── i18n/
        │   └── LanguageContext.jsx # Contexto de traducción en vivo Inglés / Español
        ├── pages/                 # Dashboard, HardwareDetail, LiveMonitor, Programs, Drivers, Startup, Cleaner, Health
        └── styles/theme.css       # Sistema de diseño técnico sobrio Claro/Oscuro
```

---

## Endpoints de la API REST y SSE

| Método | Ruta | Descripción |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Estado del servicio y versión actual de SysLoom |
| `GET` | `/api/update-check` | Comprueba en GitHub Releases si existe una versión más reciente |
| `GET` | `/api/spec-card` | Genera la ficha técnica del equipo en formato Markdown |
| `GET` | `/api/live` | Stream SSE en tiempo real de CPU, RAM, Red (RX/TX) y Top Procesos |
| `GET` | `/api/sistema` · `/procesador` · `/placa` · `/bios` · `/ram` · `/disco` · `/graficos` · `/red` · `/wifi` · `/usb` | Diagnóstico detallado de hardware y SO (acepta `?refresh=true`) |
| `GET` | `/api/puertos` | Puertos TCP/UDP en escucha y conexiones de red activas |
| `POST` | `/api/procesos/kill` · `/api/procesos/restart` | Detiene o reinicia un proceso por `pid` (procesos críticos protegidos) |
| `GET` | `/api/programas/installed` · `/api/programas/runtimes` | Aplicaciones instaladas en el SO y runtimes de desarrollo detectados |
| `POST` | `/api/programas/uninstall` | Abre el desinstalador oficial mediante `id` opaco validado en servidor |
| `GET` / `POST` | `/api/startup` · `/api/startup/toggle` | Lista y habilita/deshabilita aplicaciones de inicio de usuario |
| `GET` / `POST` | `/api/cleaner/scan` · `/api/cleaner/clean` | Escanea y limpia categorías seguras de caché/temporales en lista blanca |
| `GET` | `/api/cleaner/large-files` | Escanea discos y directorios de usuario para encontrar los archivos más grandes |
| `POST` | `/api/cleaner/reveal` | Muestra de forma segura un archivo validado en el explorador nativo del sistema |
| `GET` / `POST` | `/api/drivers` · `/drivers/updates` · `/drivers/upgrade` · `/drivers/open-tool` | Auditoría WMI de controladores, actualizaciones Winget y herramientas de Windows |
| `GET` / `POST` / `DELETE` | `/api/health-check` · `/api/snapshots` | Cálculo de Health Score y gestión de snapshots históricos |
| `GET` | `/api/report?format=pdf\|csv\|json\|md` | Genera un reporte técnico imprimible en PDF o descargable |

> Se mantienen también los alias heredados bajo `/DS/*` por compatibilidad con la v1. Las rutas desconocidas bajo `/api/*` devuelven una respuesta estructurada JSON `404`.

---

## Seguridad y privacidad

- **Acceso local por defecto (`127.0.0.1`):** El servidor embebido solo escucha en `localhost` y nunca se expone a la red salvo configuración explícita (`HOST=0.0.0.0`).
- **Cero telemetría y cero rastreo:** Toda la inspección de hardware, métricas y snapshots permanecen estrictamente en tu equipo. Ningún dato de diagnóstico se envía a terceros.
- **Rutas en lista blanca e IDs opacos en servidor:** La desinstalación de programas, el limpiador de espacio, la apertura de archivos grandes en el Explorador, el gestor de inicio y las actualizaciones de Winget utilizan **IDs opacos y listas blancas validadas en servidor**, nunca rutas ni comandos arbitrarios enviados desde la interfaz.
- **Protección de procesos críticos:** Se bloquea automáticamente la detención de procesos esenciales del kernel, del sistema operativo y del propio SysLoom, y toda acción sensible solicita confirmación explícita.

---

## Historia y Origen

**SysLoom** nació originalmente como un conjunto de tres repositorios independientes —`Datos_DS_Consola`, `API_Datos_DS` y `React_DS_Datos`— creados por **Arnold Alfaro ([@Alfart18](https://github.com/Alfart18))** durante sus primeros pasos en el mundo laboral tecnológico en **DSCont**.

Aquel primer proyecto representa un hito muy especial y una gran etapa de aprendizaje profesional. Hoy evoluciona, se unifica en este repositorio y renace como **SysLoom**: un proyecto **Open Source** independiente, abierto a la comunidad y completamente modernizado en arquitectura, rendimiento, seguridad y experiencia de usuario.

---

## Contribuir y Licencia

Las contribuciones, reportes de errores y sugerencias son bienvenidas. Consulta [CONTRIBUTING.md](./CONTRIBUTING.md) para conocer cómo participar y [CHANGELOG.md](./CHANGELOG.md) para el historial de versiones.

Distribuido bajo licencia **[MIT](./LICENSE)**.
