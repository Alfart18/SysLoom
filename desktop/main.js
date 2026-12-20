const path = require('path');
const fs = require('fs');
const {
  app,
  BrowserWindow,
  shell,
  dialog,
  Tray,
  Menu,
  nativeImage,
  globalShortcut,
  clipboard,
  ipcMain,
  screen,
} = require('electron');
const pkg = require('../package.json');

let mainWindow = null;
let hudWindow = null;
let hudPinned = false;
let serverInstance = null;
let serverUrl = null;
let tray = null;
let trayStatsTimer = null;
let trayStatsBusy = false;
let isQuitting = false;

const HUD_SHORTCUT = 'CommandOrControl+Shift+S';

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
}

function showAndFocusWindow() {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  if (mainWindow.isMinimized()) mainWindow.restore();
  if (!mainWindow.isVisible()) mainWindow.show();
  mainWindow.focus();
}

function hideHudWindow() {
  if (hudWindow && !hudWindow.isDestroyed() && hudWindow.isVisible()) {
    hudWindow.hide();
  }
}

function positionHudWindow() {
  if (!hudWindow || hudWindow.isDestroyed()) return;
  const { workArea } = screen.getPrimaryDisplay();
  const [width, height] = hudWindow.getSize();
  const margin = 12;
  const x = Math.round(workArea.x + workArea.width - width - margin);
  const y = Math.round(workArea.y + workArea.height - height - margin);
  hudWindow.setPosition(x, y, false);
}

app.on('second-instance', () => {
  showAndFocusWindow();
});

function getAppIconPath() {
  const candidates = [
    path.join(__dirname, '..', 'build', 'icon.ico'),
    path.join(__dirname, '..', 'build', 'icon.png'),
  ];
  return candidates.find((p) => fs.existsSync(p));
}

async function ensureServerStarted() {
  if (serverInstance && serverUrl) return;
  process.env.SYSLOOM_DATA_DIR = app.getPath('userData');
  const { startServer } = require('../server');

  const webDistDir = path.join(__dirname, '..', 'web', 'dist');
  const started = await startServer({
    port: 0,
    host: '127.0.0.1',
    silent: true,
    webDistDir,
  });

  serverInstance = started.server;
  serverUrl = started.url;
}

async function createHudWindow() {
  await ensureServerStarted();

  if (hudWindow && !hudWindow.isDestroyed()) {
    return hudWindow;
  }

  const iconPath = getAppIconPath();

  hudWindow = new BrowserWindow({
    width: 372,
    height: 500,
    frame: false,
    resizable: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    show: false,
    backgroundColor: '#06070a',
    ...(iconPath ? { icon: iconPath } : {}),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  positionHudWindow();

  hudWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (serverUrl && url.startsWith(serverUrl)) {
      return { action: 'allow' };
    }
    shell.openExternal(url);
    return { action: 'deny' };
  });

  hudWindow.on('blur', () => {
    if (!hudPinned && hudWindow && !hudWindow.isDestroyed() && hudWindow.isVisible()) {
      hudWindow.hide();
    }
  });

  hudWindow.on('close', (event) => {
    if (!isQuitting) {
      event.preventDefault();
      hudWindow.hide();
    }
  });

  hudWindow.on('closed', () => {
    hudWindow = null;
  });

  await hudWindow.loadURL(`${serverUrl}/hud`);
  return hudWindow;
}

async function toggleHudWindow() {
  const win = await createHudWindow();
  if (!win || win.isDestroyed()) return;

  if (win.isVisible()) {
    win.hide();
  } else {
    positionHudWindow();
    win.show();
    win.focus();
  }
}

async function copySpecCardToClipboard() {
  try {
    await ensureServerStarted();
    const { generateSpecCardMarkdown } = require('../server/services/reportService');
    const markdown = await generateSpecCardMarkdown();
    if (markdown) {
      clipboard.writeText(markdown);
    }
  } catch {
    // No bloquear el menú de bandeja si falla la lectura temporal
  }
}

async function updateTrayTooltip() {
  if (!tray || trayStatsBusy || isQuitting) return;
  trayStatsBusy = true;
  try {
    const systemService = require('../server/services/systemService');
    const snapshot = await systemService.getLiveSnapshot();
    const cpu = Math.round(Number(snapshot?.cpu?.total) || 0);
    const ram = Math.round(Number(snapshot?.memory?.percent) || 0);
    if (tray && !tray.isDestroyed()) {
      tray.setToolTip(`SysLoom v${pkg.version} — CPU ${cpu}% · RAM ${ram}%`);
    }
  } catch {
    // Ignorar errores transitorios de telemetría
  } finally {
    trayStatsBusy = false;
  }
}

function startTrayStatsLoop() {
  if (trayStatsTimer) return;
  updateTrayTooltip();
  trayStatsTimer = setInterval(updateTrayTooltip, 5000);
}

function stopTrayStatsLoop() {
  if (trayStatsTimer) {
    clearInterval(trayStatsTimer);
    trayStatsTimer = null;
  }
}

function registerIpcHandlers() {
  ipcMain.handle('sysloom:open-full', async () => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      showAndFocusWindow();
    } else {
      await createMainWindow();
    }
    hideHudWindow();
    return { ok: true };
  });

  ipcMain.handle('sysloom:show-hud', async () => {
    await toggleHudWindow();
    return { ok: true };
  });

  ipcMain.handle('sysloom:hide-hud', () => {
    hideHudWindow();
    return { ok: true };
  });

  ipcMain.handle('sysloom:toggle-hud-pin', (_event, pinned) => {
    hudPinned = typeof pinned === 'boolean' ? pinned : !hudPinned;
    if (hudWindow && !hudWindow.isDestroyed()) {
      hudWindow.setAlwaysOnTop(true, hudPinned ? 'floating' : 'normal');
    }
    return { pinned: hudPinned };
  });
}

function registerGlobalShortcuts() {
  try {
    globalShortcut.register(HUD_SHORTCUT, () => {
      toggleHudWindow().catch(() => {});
    });
  } catch {
    // El atajo global puede estar ocupado por otra aplicación del SO
  }
}

function createTray() {
  if (tray) return;
  try {
    const iconPath = getAppIconPath();
    let trayIcon = iconPath ? nativeImage.createFromPath(iconPath) : nativeImage.createEmpty();
    if (!trayIcon.isEmpty() && process.platform === 'win32') {
      trayIcon = trayIcon.resize({ width: 16, height: 16 });
    }

    tray = new Tray(trayIcon);
    tray.setToolTip(`SysLoom v${pkg.version} — System Diagnostics & Telemetry`);

    const contextMenu = Menu.buildFromTemplate([
      {
        label: 'Abrir Panel / Open Dashboard',
        click: () => {
          if (mainWindow && !mainWindow.isDestroyed()) {
            showAndFocusWindow();
          } else {
            createMainWindow().catch(() => {});
          }
        },
      },
      {
        label: 'Mini-HUD (Ctrl+Shift+S)',
        click: () => {
          toggleHudWindow().catch(() => {});
        },
      },
      {
        label: 'Copiar Ficha MD / Copy Spec Card',
        click: () => {
          copySpecCardToClipboard().catch(() => {});
        },
      },
      {
        label: 'Recargar / Reload',
        click: () => {
          if (mainWindow && !mainWindow.isDestroyed()) {
            mainWindow.webContents.reload();
            showAndFocusWindow();
          }
        },
      },
      { type: 'separator' },
      {
        label: 'Salir / Quit',
        click: () => {
          isQuitting = true;
          app.quit();
        },
      },
    ]);

    tray.setContextMenu(contextMenu);
    tray.on('click', () => {
      if (mainWindow && !mainWindow.isDestroyed()) {
        showAndFocusWindow();
      } else {
        createMainWindow().catch(() => {});
      }
    });

    startTrayStatsLoop();
  } catch {
    tray = null;
  }
}

async function createMainWindow() {
  await ensureServerStarted();

  const iconPath = getAppIconPath();

  mainWindow = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 980,
    minHeight: 680,
    title: 'SysLoom — Diagnóstico y Telemetría del Sistema',
    backgroundColor: '#06070a',
    autoHideMenuBar: true,
    show: false,
    ...(iconPath ? { icon: iconPath } : {}),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith(serverUrl)) {
      return { action: 'allow' };
    }
    shell.openExternal(url);
    return { action: 'deny' };
  });

  mainWindow.on('close', (event) => {
    if (!isQuitting && tray) {
      event.preventDefault();
      mainWindow.hide();
    }
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  await mainWindow.loadURL(serverUrl);
}

app.whenReady().then(async () => {
  try {
    registerIpcHandlers();
    await createMainWindow();
    createTray();
    registerGlobalShortcuts();
    // Pre-crear Mini-HUD oculto para apertura instantánea con Ctrl+Shift+S
    createHudWindow().catch(() => {});
  } catch (err) {
    dialog.showErrorBox(
      'Error al iniciar SysLoom',
      `No se pudo inicializar el motor local de SysLoom.\n\nDetalle: ${err.message}`
    );
    isQuitting = true;
    app.quit();
  }

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createMainWindow();
    } else {
      showAndFocusWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin' && (!tray || isQuitting)) {
    app.quit();
  }
});

app.on('will-quit', () => {
  try {
    globalShortcut.unregisterAll();
  } catch {
    // Ignorar errores al liberar atajos globales
  }
});

app.on('before-quit', () => {
  isQuitting = true;
  stopTrayStatsLoop();
  if (hudWindow && !hudWindow.isDestroyed()) {
    try {
      hudWindow.destroy();
    } catch {
      // Ignorar errores al cerrar Mini-HUD
    }
    hudWindow = null;
  }
  if (tray) {
    try {
      tray.destroy();
    } catch {
      // Ignorar errores al destruir el icono de bandeja
    }
    tray = null;
  }
  if (serverInstance) {
    try {
      serverInstance.close();
    } catch {
      // Ignorar errores al cerrar el servidor local
    }
    serverInstance = null;
  }
});
