const path = require('path');
const fs = require('fs');
const { app, BrowserWindow, shell, dialog, Tray, Menu, nativeImage } = require('electron');

let mainWindow = null;
let serverInstance = null;
let serverUrl = null;
let tray = null;
let isQuitting = false;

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

function createTray() {
  if (tray) return;
  try {
    const iconPath = getAppIconPath();
    let trayIcon = iconPath ? nativeImage.createFromPath(iconPath) : nativeImage.createEmpty();
    if (!trayIcon.isEmpty() && process.platform === 'win32') {
      trayIcon = trayIcon.resize({ width: 16, height: 16 });
    }

    tray = new Tray(trayIcon);
    tray.setToolTip('SysLoom — System Diagnostics & Telemetry');

    const contextMenu = Menu.buildFromTemplate([
      {
        label: 'Abrir / Open SysLoom',
        click: () => {
          if (mainWindow && !mainWindow.isDestroyed()) {
            showAndFocusWindow();
          } else {
            createMainWindow().catch(() => {});
          }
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
  } catch {
    tray = null;
  }
}

async function createMainWindow() {
  if (!serverInstance || !serverUrl) {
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
    await createMainWindow();
    createTray();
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

app.on('before-quit', () => {
  isQuitting = true;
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
