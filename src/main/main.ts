import { app, BrowserWindow, ipcMain, dialog, shell } from 'electron';
import path from 'path';
import { VideoProcessor } from './videoProcessor';
import { SettingsManager } from './settingsManager';

let mainWindow: BrowserWindow | null = null;
const videoProcessor = new VideoProcessor();
const settingsManager = new SettingsManager();

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 900,
    minHeight: 600,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
    },
    titleBarStyle: 'hiddenInset',
    show: false,
  });

  // 加载渲染进程页面
  const rendererPath = path.join(__dirname, '../renderer/index.html');
  mainWindow.loadFile(rendererPath);

  mainWindow.once('ready-to-show', () => {
    mainWindow?.show();
  });

  // 隐藏菜单栏
  mainWindow.setMenuBarVisibility(false);

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// IPC handlers
ipcMain.handle('select-video', async () => {
  const result = await dialog.showOpenDialog(mainWindow!, {
    properties: ['openFile', 'multiSelections'],
    filters: [
      { name: '视频文件', extensions: ['mp4', 'avi', 'mov', 'mkv', 'flv', 'wmv', 'webm'] },
      { name: '所有文件', extensions: ['*'] },
    ],
  });
  return result.filePaths;
});

ipcMain.handle('select-watermark', async () => {
  const result = await dialog.showOpenDialog(mainWindow!, {
    properties: ['openFile'],
    filters: [
      { name: '图片文件', extensions: ['png', 'jpg', 'jpeg', 'gif', 'bmp', 'webp'] },
    ],
  });
  return result.filePaths[0] || null;
});

ipcMain.handle('process-videos', async (event, options) => {
  try {
    const settings = settingsManager.getSettings();
    
    for (const videoPath of options.videoPaths) {
      await videoProcessor.addWatermark({
        videoPath,
        watermarkPath: options.watermarkPath,
        position: options.position,
        opacity: options.opacity,
        scale: options.scale,
        outputSuffix: options.outputSuffix || settings.outputSuffix || 'watermark',
        enableCompression: settings.enableCompression,
        onProgress: (progress) => {
          event.sender.send('processing-progress', {
            videoPath,
            progress,
          });
        },
      });
    }
    
    return { success: true };
  } catch (error) {
    return { success: false, error: (error as Error).message };
  }
});

ipcMain.handle('get-settings', () => {
  return settingsManager.getSettings();
});

ipcMain.handle('save-settings', (event, settings) => {
  settingsManager.saveSettings(settings);
  return true;
});

ipcMain.handle('get-watermark-path', () => {
  return settingsManager.getSettings().watermarkPath;
});

ipcMain.handle('save-watermark-path', (event, watermarkPath: string) => {
  const settings = settingsManager.getSettings();
  settings.watermarkPath = watermarkPath;
  settingsManager.saveSettings(settings);
  return true;
});

// 打开文件所在文件夹
ipcMain.handle('open-folder', (event, filePath: string) => {
  try {
    const dirPath = path.dirname(filePath);
    shell.openPath(dirPath);
    return true;
  } catch (error) {
    console.error('Failed to open folder:', error);
    return false;
  }
});
