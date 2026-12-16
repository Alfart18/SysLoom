const path = require('path');
const fs = require('fs');
const { app, BrowserWindow, shell, dialog } = require('electron');

let mainWindow = null;
let serverInstance = null;
let serverUrl = null;

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
}

app.on('second-instance', () => {
  if (mainWindow) {
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.focus();
  }
});

function getAppIconPath() {
  const candidates = [
    path.join(__dirname, '..', 'build', 'icon.ico'),
    path.join(__dirname, '..', 'build', 'icon.png'),
  ];
  return candidates.find((p) => fs.existsSync(p));
}

async function createMainWindow() {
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

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  await mainWindow.loadURL(serverUrl);
}

app.whenReady().then(async () => {
  try {
    await createMainWindow();
  } catch (err) {
    dialog.showErrorBox(
      'Error al iniciar SysLoom',
      `No se pudo inicializar el motor local de SysLoom.\n\nDetalle: ${err.message}`
    );
    app.quit();
  }

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createMainWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('before-quit', () => {
  if (serverInstance) {
    try {
      serverInstance.close();
    } catch {
      // Ignorar errores al cerrar el servidor local
    }
    serverInstance = null;
  }
});
