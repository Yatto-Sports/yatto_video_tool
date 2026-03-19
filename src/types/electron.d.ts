export interface ElectronAPI {
  selectVideo: () => Promise<string[]>;
  selectWatermark: () => Promise<string | null>;
  processVideos: (options: {
    videoPaths: string[];
    watermarkPath: string;
    position: { x: number; y: number };
    opacity: number;
    scale: number;
  }) => Promise<{ success: boolean; error?: string }>;
  getSettings: () => Promise<{
    watermarkPath?: string;
    enableCompression: boolean;
    defaultPosition?: { x: number; y: number };
    defaultOpacity?: number;
    defaultScale?: number;
  }>;
  saveSettings: (settings: {
    watermarkPath?: string;
    enableCompression: boolean;
    defaultPosition?: { x: number; y: number };
    defaultOpacity?: number;
    defaultScale?: number;
  }) => Promise<boolean>;
  getWatermarkPath: () => Promise<string | undefined>;
  saveWatermarkPath: (watermarkPath: string) => Promise<boolean>;
  onProcessingProgress: (callback: (data: { videoPath: string; progress: number }) => void) => () => void;
}

declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}

export {};
