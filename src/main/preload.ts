import { contextBridge, ipcRenderer } from 'electron';

export interface ElectronAPI {
  selectVideo: () => Promise<string[]>;
  selectWatermark: () => Promise<string | null>;
  processVideos: (options: {
    videoPaths: string[];
    watermarkPath: string;
    position: { x: number; y: number };
    opacity: number;
    scale: number;
    outputSuffix: string;
  }) => Promise<{ success: boolean; error?: string }>;
  getSettings: () => Promise<{
    watermarkPath?: string;
    enableCompression: boolean;
    outputSuffix: string;
    defaultPosition?: { x: number; y: number };
    defaultOpacity?: number;
  }>;
  saveSettings: (settings: {
    watermarkPath?: string;
    enableCompression: boolean;
    outputSuffix: string;
    defaultPosition?: { x: number; y: number };
    defaultOpacity?: number;
  }) => Promise<boolean>;
  getWatermarkPath: () => Promise<string | undefined>;
  saveWatermarkPath: (watermarkPath: string) => Promise<boolean>;
  openFolder: (filePath: string) => Promise<boolean>;
  onProcessingProgress: (callback: (data: { videoPath: string; progress: number }) => void) => () => void;
}

const electronAPI: ElectronAPI = {
  selectVideo: () => ipcRenderer.invoke('select-video'),
  selectWatermark: () => ipcRenderer.invoke('select-watermark'),
  processVideos: (options) => ipcRenderer.invoke('process-videos', options),
  getSettings: () => ipcRenderer.invoke('get-settings'),
  saveSettings: (settings) => ipcRenderer.invoke('save-settings', settings),
  getWatermarkPath: () => ipcRenderer.invoke('get-watermark-path'),
  saveWatermarkPath: (watermarkPath) => ipcRenderer.invoke('save-watermark-path', watermarkPath),
  openFolder: (filePath) => ipcRenderer.invoke('open-folder', filePath),
  onProcessingProgress: (callback) => {
    const handler = (_: unknown, data: { videoPath: string; progress: number }) => callback(data);
    ipcRenderer.on('processing-progress', handler);
    return () => ipcRenderer.off('processing-progress', handler);
  },
};

contextBridge.exposeInMainWorld('electronAPI', electronAPI);
