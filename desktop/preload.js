const { contextBridge, ipcRenderer } = require('electron');
const pkg = require('../package.json');

contextBridge.exposeInMainWorld('sysloomDesktop', {
  isDesktop: true,
  version: pkg.version,
  platform: process.platform,
  openFull: () => ipcRenderer.invoke('sysloom:open-full'),
  showHud: () => ipcRenderer.invoke('sysloom:show-hud'),
  hideHud: () => ipcRenderer.invoke('sysloom:hide-hud'),
  setHudPinned: (pinned) =>
    ipcRenderer.invoke('sysloom:toggle-hud-pin', typeof pinned === 'boolean' ? pinned : undefined),
});
