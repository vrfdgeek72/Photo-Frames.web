const { app, BrowserWindow, shell, session } = require('electron');
const path = require('path');
const fs = require('fs');

function getSettingsPath() {
  return path.join(app.getPath('userData'), 'settings.json');
}

function getLastSaveDir() {
  try {
    const raw = fs.readFileSync(getSettingsPath(), 'utf8');
    const data = JSON.parse(raw);
    if (data.lastSaveDir && fs.existsSync(data.lastSaveDir)) {
      return data.lastSaveDir;
    }
  } catch {}
  return app.getPath('downloads');
}

function setLastSaveDir(dir) {
  try {
    fs.writeFileSync(getSettingsPath(), JSON.stringify({ lastSaveDir: dir }, null, 2), 'utf8');
  } catch {}
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1360,
    height: 880,
    minWidth: 980,
    minHeight: 640,
    title: 'Photo Frames',
    backgroundColor: '#F3F2EE',
    autoHideMenuBar: true,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  win.loadFile(path.join(__dirname, 'index.html'));

  win.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });
}

app.whenReady().then(() => {
  session.defaultSession.on('will-download', (_event, item) => {
    const lastDir = getLastSaveDir();
    item.setSaveDialogOptions({
      defaultPath: path.join(lastDir, item.getFilename())
    });
    item.once('done', (_e, state) => {
      if (state === 'completed') {
        const savedPath = item.getSavePath();
        if (savedPath) setLastSaveDir(path.dirname(savedPath));
      }
    });
  });

  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});