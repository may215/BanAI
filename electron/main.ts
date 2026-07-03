import { app, BrowserWindow, Menu, shell, dialog, nativeImage } from 'electron';
import path from 'path';
import { spawn, ChildProcess } from 'child_process';

let mainWindow: BrowserWindow | null = null;
let serverProcess: ChildProcess | null = null;

const isDev = process.env.NODE_ENV !== 'production';

function getServerUrl(): string {
  return isDev ? 'http://localhost:3000' : 'http://localhost:3000';
}

async function startServer(): Promise<void> {
  return new Promise((resolve, reject) => {
    const cwd = path.join(__dirname, '..');
    
    if (isDev) {
      // In dev, assume `npm run dev` is running separately
      resolve();
      return;
    }

    serverProcess = spawn('npx', ['tsx', 'server.ts'], {
      cwd,
      stdio: ['ignore', 'pipe', 'pipe'],
      env: { ...process.env, NODE_ENV: 'production' },
    });

    serverProcess.stdout?.on('data', (data: Buffer) => {
      const text = data.toString();
      console.log('[server]', text);
      if (text.includes('Server running')) {
        resolve();
      }
    });

    serverProcess.stderr?.on('data', (data: Buffer) => {
      console.error('[server]', data.toString());
    });

    serverProcess.on('error', reject);

    // Timeout after 15 seconds
    setTimeout(() => {
      resolve(); // Try anyway
    }, 15000);
  });
}

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1024,
    minHeight: 700,
    title: 'BanAI Studio',
    icon: path.join(__dirname, '..', 'public', 'icon.png'),
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
    },
    titleBarStyle: 'hiddenInset',
    backgroundColor: '#131313',
    show: false,
  });

  // Application menu
  const menuTemplate: Electron.MenuItemConstructorOptions[] = [
    {
      label: 'BanAI',
      submenu: [
        { role: 'about', label: 'About BanAI Studio' },
        { type: 'separator' },
        {
          label: 'Preferences',
          accelerator: 'Cmd+,',
          click: () => mainWindow?.webContents.executeJavaScript('window.__openSettings && window.__openSettings()'),
        },
        { type: 'separator' },
        { role: 'quit', label: 'Quit BanAI' },
      ],
    },
    {
      label: 'Edit',
      submenu: [
        { role: 'undo' },
        { role: 'redo' },
        { type: 'separator' },
        { role: 'cut' },
        { role: 'copy' },
        { role: 'paste' },
        { role: 'delete' },
        { role: 'selectAll' },
      ],
    },
    {
      label: 'View',
      submenu: [
        { role: 'reload' },
        { role: 'forceReload' },
        { role: 'toggleDevTools' },
        { type: 'separator' },
        { role: 'resetZoom' },
        { role: 'zoomIn' },
        { role: 'zoomOut' },
        { type: 'separator' },
        { role: 'togglefullscreen' },
      ],
    },
    {
      label: 'Export',
      submenu: [
        {
          label: 'Export as PNG',
          accelerator: 'CmdOrCtrl+Shift+E',
          click: () => {
            mainWindow?.webContents.executeJavaScript(
              'document.querySelector(\'button:has(span:contains("Export"))\')?.click()'
            );
          },
        },
        { type: 'separator' },
        {
          label: 'Take Screenshot',
          accelerator: 'CmdOrCtrl+Shift+S',
          click: async () => {
            const image = await mainWindow?.webContents.capturePage();
            if (!image) return;
            const { filePath } = await dialog.showSaveDialog({
              defaultPath: 'banai-screenshot.png',
              filters: [{ name: 'PNG', extensions: ['png'] }],
            });
            if (filePath) {
              // Save as PNG with proper encoding
              const fs = require('fs');
              const nativeImg = nativeImage.createFromDataURL(image.toDataURL());
              fs.writeFileSync(filePath, nativeImg.toPNG());
            }
          },
        },
      ],
    },
    {
      label: 'Window',
      submenu: [
        { role: 'minimize' },
        { role: 'close' },
      ],
    },
    {
      label: 'Help',
      submenu: [
        {
          label: 'BanAI Documentation',
          click: () => shell.openExternal('https://github.com/jimmylv/awesome-nano-banana'),
        },
        { type: 'separator' },
        {
          label: 'Get Gemini API Key',
          click: () => shell.openExternal('https://aistudio.google.com/apikey'),
        },
      ],
    },
  ];

  const menu = Menu.buildFromTemplate(menuTemplate);
  Menu.setApplicationMenu(menu);

  mainWindow.loadURL(getServerUrl());

  mainWindow.once('ready-to-show', () => {
    mainWindow?.show();
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(async () => {
  try {
    await startServer();
    createWindow();
  } catch (err) {
    console.error('Failed to start BanAI:', err);
    dialog.showErrorBox('Startup Error', 'Failed to start BanAI server. Check the console for details.');
  }
});

app.on('window-all-closed', () => {
  if (serverProcess) {
    serverProcess.kill();
    serverProcess = null;
  }
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (mainWindow === null) {
    createWindow();
  }
});

app.on('before-quit', () => {
  if (serverProcess) {
    serverProcess.kill();
    serverProcess = null;
  }
});
