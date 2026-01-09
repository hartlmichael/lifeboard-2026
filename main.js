const { app, BrowserWindow, Menu, shell, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');

let mainWindow;

function createWindow() {
  const windowStatePath = path.join(app.getPath('userData'), 'window-state.json');
  let windowState = { width: 1280, height: 800 };

  try {
    const savedState = fs.readFileSync(windowStatePath);
    windowState = JSON.parse(savedState);
  } catch {}

  mainWindow = new BrowserWindow({
    width: windowState.width,
    height: windowState.height,
    x: windowState.x,
    y: windowState.y,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'), // angepasst!
      contextIsolation: true,
      nodeIntegration: false
    },
    show: false
  });

  mainWindow.loadFile(path.join(__dirname, 'index.html')); // angepasst!
  mainWindow.once('ready-to-show', () => mainWindow.show());

  mainWindow.on('close', () => {
    const bounds = mainWindow.getBounds();
    fs.writeFileSync(windowStatePath, JSON.stringify(bounds));
  });

  const contextMenu = Menu.buildFromTemplate([
    { label: 'Minimieren', role: 'minimize' },
    { label: 'Neu laden', click: () => mainWindow.reload() },
    { label: 'DevTools', click: () => mainWindow.webContents.openDevTools() },
    { type: 'separator' },
    { label: 'Schließen', role: 'close' }
  ]);

  mainWindow.webContents.on('context-menu', () => {
    contextMenu.popup();
  });
}

ipcMain.handle('open-url', async (_, url) => {
  if (url.startsWith('http')) {
    shell.openExternal(url);
  }
});

app.whenReady().then(createWindow);
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
