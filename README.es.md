<div align="center">

<img src="docs/media/banner-en.png" alt="SysLoom — Suite Local de Diagnóstico y Telemetría de PC" width="100%">

# SysLoom

**Suite Open Source todo-en-uno de diagnóstico de PC, telemetría en tiempo real, Mini-HUD flotante, PC Doctor, Centro de Seguridad, control de procesos y puertos, y gestión segura de almacenamiento.**

[English](./README.md) · **Español** · [Português (BR)](./docs/readme/README.pt-BR.md) · [简体中文](./docs/readme/README.zh-CN.md) · [Français](./docs/readme/README.fr.md) · [Deutsch](./docs/readme/README.de.md)

[![Licencia: MIT](https://img.shields.io/badge/Licencia-MIT-0f172a?style=for-the-badge)](./LICENSE)
[![Versión](https://img.shields.io/github/v/release/Alfart18/SysLoom?style=for-the-badge&label=Release&color=1e3a8a&labelColor=0f172a)](https://github.com/Alfart18/SysLoom/releases/latest)
[![Descargas](https://img.shields.io/github/downloads/Alfart18/SysLoom/total?style=for-the-badge&label=Descargas&color=334155&labelColor=0f172a)](https://github.com/Alfart18/SysLoom/releases)
[![Plataformas](https://img.shields.io/badge/Plataformas-Windows%20%7C%20Linux%20%7C%20macOS-475569?style=for-the-badge&labelColor=0f172a)](https://github.com/Alfart18/SysLoom/releases/latest)
[![CI](https://img.shields.io/github/actions/workflow/status/Alfart18/SysLoom/ci.yml?style=for-the-badge&label=CI&color=1e3a8a&labelColor=0f172a)](./.github/workflows/ci.yml)

**App de Escritorio (`.exe` · `.AppImage` · `.dmg`) · Web UI (Claro & Oscuro · EN/ES) · API REST + SSE · CLI Interactivo**

[Sitio Web](https://alfart18.github.io/SysLoom/) · [Última Versión](https://github.com/Alfart18/SysLoom/releases/latest) · [Guía para IT Admins](./docs/FOR-IT-ADMINS.md) · [Changelog](./CHANGELOG.md)

</div>

---

## Míralo en acción

<p align="center">
  <img src="docs/media/demo-en.gif" alt="Demo de SysLoom v2.6.0" width="100%">
  <br />
  <sub><strong>SysLoom v2.6.0</strong> — Paleta de Comandos (<code>Ctrl+K</code>), Barra Lateral Colapsable (<code>Ctrl+B</code>), Mini-HUD flotante (<code>Ctrl+Shift+S</code>), PC Doctor en 1 clic, Centro de Seguridad y Analizador de Almacenamiento</sub>
</p>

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
  <tr>
    <td width="50%" align="center">
      <img src="docs/screenshots/security-center.png" alt="Centro de Seguridad de SysLoom — Windows Defender, Inspector de Firmas y Puertos Expuestos" width="100%" />
      <br />
      <sub><strong>Centro de Seguridad</strong> — Integración nativa con Windows Defender e inspector Authenticode y SHA-256</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/screenshots/command-palette.png" alt="Paleta de Comandos de SysLoom (Ctrl+K) — Búsqueda Fuzzy y Acciones Instantáneas" width="100%" />
      <br />
      <sub><strong>Paleta de Comandos (<code>Ctrl+K</code>)</strong> — Navegación fuzzy, 13 acciones rápidas y atajos de teclado (<code>?</code>)</sub>
    </td>
  </tr>
</table>

---

## Novedades en v2.6.0

- **Paleta Global de Comandos (`Ctrl+K` / `/`):** Lanzador instantáneo estilo Spotlight con búsqueda fuzzy tolerante a tildes, historial de recientes, pie con CPU/RAM en vivo y 13 acciones integradas (copiar Ficha MD, exportar PDF/CSV/JSON, alternar tema/barra lateral/idioma, buscar actualizaciones, abrir Defender y más).
- **Barra Lateral Colapsable (`Ctrl+B`) y Panel de Atajos (`?`):** Alterna entre el sidebar completo y un riel compacto de iconos (`68 px`), o pulsa `?` en cualquier pantalla para ver todos los atajos.
- **Franja Ejecutiva de Acceso Rápido en el Dashboard:** Tarjetas superiores de acceso inmediato a **PC Doctor**, **Centro de Seguridad**, **Espacio y Archivos Grandes** y **Procesos y Puertos**.
- **Centro de Seguridad (v2.5.0+):** Estado nativo de **Windows Defender**, Escaneo Rápido, actualización de firmas, **inspector Authenticode y SHA-256 local** (consulta solo por hash en VirusTotal) y auditoría de **puertos expuestos (`0.0.0.0` / `::`)**.
- **También en la Suite (v2.4.0+):** **Mini-HUD flotante (`Ctrl+Shift+S`)**, **System Tray en vivo**, **PC Doctor en 1 clic** (Antes vs. Después), compilaciones multiplataforma (`.exe`, `.AppImage`, `.dmg`), **[Guía para IT Admins](./docs/FOR-IT-ADMINS.md)** y documentación en **[GitHub Pages](https://alfart18.github.io/SysLoom/)**.

---

## ¿Por qué SysLoom?

- **100% Local y Privado:** Se ejecuta estrictamente en `127.0.0.1`, sin rastreo, sin anuncios y sin telemetría oculta enviada a servidores externos.
- **Una Sola App Nativa y Sobria:** Reemplaza decenas de utilidades dispersas (visores de hardware, auditores de puertos, gestores de inicio, limpiadores de caché y buscadores de actualizaciones) con una interfaz rápida y libre de distracciones.
- **Siempre a un Atajo:** Con el **Mini-HUD Flotante (`Ctrl+Shift+S`)** y la **Bandeja del Sistema en Vivo**, el diagnóstico está siempre a un clic o atajo de distancia sin saturar el escritorio.
- **Tarjeta Spec Card en Markdown en 1 Clic:** Copia al portapapeles un resumen técnico limpio en Markdown con tu hardware y sistema operativo, listo para pegar en issues de GitHub, reportes de bugs o soporte técnico.
- **Limpiador Seguro y Analizador de Archivos Grandes:** Recupera espacio solo en cachés seguras predefinidas (`%TEMP%`, `npm`, `pip`, `Yarn`, Papelera) y detecta los archivos más pesados para abrir su ubicación de forma segura en el Explorador.
- **Pensado para Desarrolladores, Power Users y TI:** Libera puertos TCP/UDP ocupados (`3000`, `5432`, `8080`), ejecuta **PC Doctor**, audita controladores firmados por WMI, actualiza paquetes con **Winget** en 1 clic, alterna en vivo entre **Español e Inglés** o automatiza mediante **CLI**, **API REST** y **SSE**.

---

## Características principales

| Módulo | Qué incluye |
| :--- | :--- |
| **Dashboard y Telemetría en Vivo** | Gráficas en tiempo real (SSE) de CPU, RAM y tráfico de red (RX/TX), ficha del equipo, botón **Copiar Spec Card en Markdown** en 1 clic, buscador global, **Verificador de Actualizaciones**, interfaz bilingüe **EN / ES** y tema técnico sobrio **Claro / Oscuro**. |
| **Mini-HUD Flotante y System Tray en Vivo** | El atajo global **`Ctrl+Shift+S`** despliega un Mini-HUD siempre visible con Top Procesos, liberación de puertos en 1 clic y Copiar Spec MD, junto a un **System Tray en vivo** con CPU/RAM en tiempo real y acciones rápidas. |
| **PC Doctor en 1 Clic** | Ejecuta una auditoría guiada (`GET /api/doctor/audit`) y aplica optimizaciones seguras en lista blanca (`POST /api/doctor/fix`) con una comparativa real **Antes vs. Después**. |
| **Centro de Seguridad** | Integración nativa con **Windows Defender** (protección en tiempo real, perfiles de firewall, frescura de firmas, Escaneo Rápido en 1 clic, actualización de firmas e historial de amenazas—sin driver de kernel propio), **inspector de firma Authenticode y SHA-256 local** para carpetas de riesgo (`%TEMP%`, `Downloads`, `Public`) con **consulta VirusTotal solo por hash** (nunca sube archivos) y **auditoría de puertos expuestos (`0.0.0.0` / `::`)**. |
| **App de Escritorio Multiplataforma** | Aplicación nativa en Electron para **Windows** (`.exe` Setup y Portable), **Linux** (`.AppImage`) y **macOS** (`.dmg`), con servidor local embebido, selección automática de puerto libre y sin requerir Node.js. |
| **12 Módulos de Diagnóstico Rápido** | Inspección detallada de Procesador, Memoria RAM (resumen + módulos físicos), Almacenamiento (SSD/HDD + particiones), Placa Madre, Gráficos (GPU + monitores), BIOS/UEFI, USB, Sistema Operativo, Red y Wi-Fi respaldados por caché TTL en memoria. |
| **Procesos y Puertos Abiertos** | Carga por hilo de CPU, tabla de procesos activos con acciones seguras para **Detener** o **Reiniciar** aplicaciones (procesos críticos protegidos), y auditor de **puertos TCP/UDP en escucha** para liberar puertos ocupados (`3000`, `5432`, `8080`, etc.). |
| **Programas y Entornos de Desarrollo** | Lista las aplicaciones reales instaladas en el sistema (búsqueda, orden por tamaño/fecha) con botón **Desinstalar seguro** que lanza el asistente oficial tras confirmación, más pestaña de **Entornos de Desarrollo** (Node, Git, Docker, Python, Java, etc.). |
| **Controladores y Actualizaciones Winget** | Inventario de controladores firmados (WMI) con alertas de drivers antiguos (+3 años), buscador de actualizaciones vía **Winget** con actualización en 1 clic, y accesos directos a **Windows Update (Drivers opcionales)** y **Administrador de Dispositivos**. |
| **Gestor de Aplicaciones de Inicio** | Visualiza qué aplicaciones arrancan con el sistema y permite habilitar o deshabilitar entradas de usuario de forma 100% reversible. |
| **Limpiador Seguro y Archivos Grandes** | Escanea y limpia únicamente ubicaciones seguras en lista blanca (`%TEMP%`, `npm`, `pip`, `Yarn`, Papelera) omitiendo archivos en uso sin errores, junto con un **Analizador de Archivos Grandes** para ubicar archivos pesados y mostrarlos en el Explorador. |
| **Salud del Equipo, Snapshots y Reportes** | **Health Score (0–100)** con alertas reales (RAM, espacio en disco, S.M.A.R.T., temperatura, arranque, batería), **Snapshots históricos** comparables lado a lado y exportación en **PDF imprimible**, **CSV (Excel)**, **JSON** y **Markdown**. |
| **Modo Consola (CLI) y Automatización** | Menú interactivo en terminal y comandos de exportación directa (`--export json\|csv\|md --out <archivo>`) para auditorías programadas y scripts sin abrir el navegador. |

---

## Cómo se compara SysLoom

Comparativa objetiva y a nivel de características entre **SysLoom** y herramientas comerciales conocidas dentro de distintas categorías de utilidades para PC:

| Herramienta | Enfoque Principal | Licencia | Costo | Utilidades Incluidas | Solo Local / Anuncios |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **SysLoom (OSS)** | Diagnóstico, telemetría, mantenimiento y auditoría de seguridad | MIT Open Source | Gratis | Suite todo-en-uno | Sin anuncios, cero telemetría (`127.0.0.1`) |
| **CCleaner Pro** | Limpieza de disco y optimización del sistema | Propietaria | Pago / Suscripción | Limpiador multi-herramienta | Varía según plan; avisos de mejora en versión gratuita |
| **AIDA64 Extreme** | Información avanzada de hardware y benchmarks | Propietaria | Licencia paga | Diagnóstico y benchmarks | Licencia comercial de escritorio |
| **TreeSize Pro** | Análisis de espacio en disco y reportes | Propietaria | Licencia paga | Propósito único (almacenamiento) | Licencia comercial de escritorio |
| **Revo Uninstaller Pro** | Desinstalación de programas y restos | Propietaria | Licencia paga | Propósito único (desinstalación) | Pago; versión gratuita limitada |
| **GlassWire** | Monitoreo de red y alertas de firewall | Propietaria | Pago / Suscripción | Propósito único (red) | Opciones de cuenta/nube; límites en versión gratuita |

*Los nombres de productos son marcas comerciales de sus respectivos propietarios y se mencionan únicamente con fines de comparación objetiva de características.*

---

## Descarga e Instalación

No necesitas instalar Node.js ni usar la consola para utilizar la aplicación de escritorio:

> **Última versión:** Descarga directamente desde **[Releases de GitHub](https://github.com/Alfart18/SysLoom/releases/latest)** (consulta [CHANGELOG.md](./CHANGELOG.md) para ver todas las novedades de v2.6.0).

| Plataforma | Paquetes | Notas |
| :--- | :--- | :--- |
| **Windows (x64)** | `SysLoom-Setup-x.x.x.exe` · `SysLoom-Portable-x.x.x.exe` | Instalador NSIS (accesos directos y soporte silencioso `/S`) o ejecutable portable |
| **Linux (x64)** | `SysLoom-x.x.x.AppImage` | AppImage ejecutable; otorga permiso (`chmod +x`) y ejecuta |
| **macOS (arm64 / x64)** | `SysLoom-x.x.x.dmg` | Arrastra SysLoom a la carpeta Aplicaciones |

### WinGet (Gestor de Paquetes de Windows)

```powershell
# Listo / pendiente de envío a winget-pkgs — usa GitHub Releases arriba mientras se aprueba
winget install Alfart18.SysLoom
```

¿Despliegas en múltiples equipos? Consulta la **[Guía para IT Admins](./docs/FOR-IT-ADMINS.md)** para instalaciones silenciosas, verificación SHA256 y exportación de inventario automatizada.

---

## Modo Desarrollador / Desde el código fuente

### Requisitos
- **Node.js 18+** (recomendado 20 o superior)
- **Windows 10/11** para soporte nativo completo (Registro, WMI, Winget, Windows Update y System Tray), o **Linux / macOS** para diagnóstico base, Web UI, CLI, telemetría en vivo y Mini-HUD.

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

### Generar instaladores localmente

```bash
npm run desktop:build
```

Los instaladores y binarios se generarán en la carpeta `release/`.

---

## Comandos CLI y Exportación

```bash
# Abrir aplicación de escritorio (incluye Mini-HUD Ctrl+Shift+S y System Tray en vivo)
npm run desktop:dev

# Compilar instalador(es) de escritorio localmente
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

# Exportar a una ruta específica (ideal para scripts y tareas programadas)
node bin/sysloom.js --export json --out C:\Reports\sysloom-inventory.json

# Modo desarrollo con recarga en caliente (en dos terminales separadas)
npm run dev:api   # Backend Express en http://127.0.0.1:3000
npm run dev:web   # Frontend Vite en http://localhost:5173 (con proxy a /api)
```

---

## Arquitectura del proyecto

```text
SysLoom/
├── bin/
│   └── sysloom.js                 # Punto de entrada unificado (--web, --cli, --export, --out)
├── build/
│   └── icon.png                   # Icono de la aplicación de escritorio y System Tray
├── cli/
│   └── menu.js                    # Menú interactivo en consola
├── desktop/
│   ├── main.js                    # Proceso principal Electron (ventana, Mini-HUD Ctrl+Shift+S, Tray en vivo y servidor embebido)
│   └── preload.js                 # Bridge seguro (contextBridge) entre Electron y la interfaz web
├── docs/
│   ├── index.html                 # Landing page para GitHub Pages (estilo sobrio Claro/Oscuro)
│   ├── styles.css                 # Estilos del sitio
│   ├── FOR-IT-ADMINS.md           # Guía de despliegue IT, automatización CLI y seguridad
│   ├── media/                     # Banner de README y GIF animado
│   ├── readme/                    # READMEs traducidos (pt-BR, zh-CN, fr, de)
│   └── screenshots/               # Capturas de Dashboard, Analizador de Almacenamiento y Centro de Seguridad (v2.5.0)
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
│       ├── doctorService.js       # Motor de PC Doctor en 1 clic (auditoría y optimización Antes vs. Después)
│       ├── securityService.js     # Centro de Seguridad: Defender, inspector Authenticode/SHA-256 y puertos expuestos (v2.5.0)
│       ├── reportService.js       # Generador de reportes PDF/HTML imprimible, CSV, JSON y Markdown
│       └── updateService.js       # Verificador de nuevas versiones contra GitHub Releases
└── web/                           # Frontend React 18 + Vite (Tema Sobrio Claro/Oscuro · EN/ES)
    └── src/
        ├── components/            # Layout con Sidebar, Mini-HUD, DonutGauge, LiveChart, Skeletons y Modales
        ├── hooks/                 # useApiData, useLiveMetrics (EventSource SSE)
        ├── i18n/
        │   └── LanguageContext.jsx # Contexto de traducción en vivo Inglés / Español
        ├── pages/                 # Dashboard, Doctor, SecurityCenter (v2.5.0), HardwareDetail, LiveMonitor, Programs, Drivers, Startup, Cleaner, Health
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
| `GET` | `/api/doctor/audit` | Ejecuta la auditoría de PC Doctor en 1 clic y devuelve optimizaciones seguras con métricas base |
| `POST` | `/api/doctor/fix` | Aplica las optimizaciones seguras seleccionadas en lista blanca y devuelve la comparativa Antes vs. Después |
| `GET` | `/api/security/status` | Estado en tiempo real de Windows Defender, perfiles de firewall, frescura de firmas e historial de amenazas |
| `GET` | `/api/security/audit` | Audita procesos en carpetas escribibles (`%TEMP%`, `Downloads`, `Public`) y puertos expuestos (`0.0.0.0` / `::`) |
| `GET` | `/api/security/scan-state` | Estado y progreso actual del escaneo rápido y actualización de firmas de Defender |
| `POST` | `/api/security/quick-scan` | Inicia un Escaneo Rápido nativo de Windows Defender |
| `POST` | `/api/security/update-signatures` | Inicia la actualización nativa de firmas de Windows Defender |
| `POST` | `/api/security/inspect` | Calcula el SHA-256 local y verifica la firma Authenticode de un ejecutable validado (consulta VirusTotal solo por hash) |
| `POST` | `/api/security/open-defender` | Abre Seguridad de Windows / Defender directamente en el equipo |
| `GET` / `POST` / `DELETE` | `/api/health-check` · `/api/snapshots` | Cálculo de Health Score y gestión de snapshots históricos |
| `GET` | `/api/report?format=pdf\|csv\|json\|md` | Genera un reporte técnico imprimible en PDF o descargable |

> Se mantienen también los alias heredados bajo `/DS/*` por compatibilidad con la v1. Las rutas desconocidas bajo `/api/*` devuelven una respuesta estructurada JSON `404`.

---

## Seguridad y privacidad

- **Acceso local por defecto (`127.0.0.1`):** El servidor embebido solo escucha en `localhost` y nunca se expone a la red salvo configuración explícita (`HOST=0.0.0.0`).
- **Cero telemetría y cero rastreo:** Toda la inspección de hardware, métricas y snapshots permanecen estrictamente en tu equipo. Ningún dato de diagnóstico se envía a terceros. La consulta opcional a **VirusTotal** en el Centro de Seguridad es **solo por hash (SHA-256)** y nunca sube archivos.
- **Sin driver de kernel propio:** El Centro de Seguridad se apoya directamente en las APIs nativas de **Windows Defender** y utilidades estándar del sistema operativo—sin agentes adicionales invasivos.
- **Rutas en lista blanca e IDs opacos en servidor:** La desinstalación de programas, el limpiador de espacio, las correcciones de PC Doctor, la apertura de archivos grandes en el Explorador, el gestor de inicio y las actualizaciones de Winget utilizan **IDs opacos y listas blancas validadas en servidor**, nunca rutas ni comandos arbitrarios enviados desde la interfaz.
- **Protección de procesos críticos:** Se bloquea automáticamente la detención de procesos esenciales del kernel, del sistema operativo y del propio SysLoom, y toda acción sensible solicita confirmación explícita.

---

## Historia y Origen

**SysLoom** nació originalmente como un conjunto de tres repositorios independientes —`Datos_DS_Consola`, `API_Datos_DS` y `React_DS_Datos`— creados por **Arnold Alfaro ([@Alfart18](https://github.com/Alfart18))** durante sus primeros pasos en el mundo laboral tecnológico en **DSCont**.

Aquel primer proyecto representa un hito muy especial y una gran etapa de aprendizaje profesional. Hoy evoluciona, se unifica en este repositorio y renace como **SysLoom**: un proyecto **Open Source** independiente, abierto a la comunidad y completamente modernizado en arquitectura, rendimiento, seguridad y experiencia de usuario.

---

## Contribuir y Licencia

Las contribuciones, reportes de errores, traducciones y sugerencias son bienvenidas. Consulta [CONTRIBUTING.md](./CONTRIBUTING.md) para conocer cómo participar y [CHANGELOG.md](./CHANGELOG.md) para el historial de versiones.

Distribuido bajo licencia **[MIT](./LICENSE)**.
