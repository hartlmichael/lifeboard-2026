const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('lifeboardAPI', {
  exportBackup: (data) => ipcRenderer.invoke('export-backup', data),
  importBackup: () => ipcRenderer.invoke('import-backup')
});
