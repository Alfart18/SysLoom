const { contextBridge } = require('electron');
const pkg = require('../package.json');

contextBridge.exposeInMainWorld('sysloomDesktop', {
  isDesktop: true,
  version: pkg.version,
  platform: process.platform,
});
