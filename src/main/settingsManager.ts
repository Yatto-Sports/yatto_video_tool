import { app } from 'electron';
import fs from 'fs';
import path from 'path';

export interface AppSettings {
  watermarkPath?: string;
  enableCompression: boolean;
  outputSuffix: string;
  defaultPosition: { x: number; y: number };
  defaultOpacity: number;
  defaultScale: number;
}

const DEFAULT_SETTINGS: AppSettings = {
  enableCompression: false,
  outputSuffix: 'watermark',
  defaultPosition: { x: 20, y: 20 },
  defaultOpacity: 0.8,
  defaultScale: 0.15,
};

export class SettingsManager {
  private settingsPath: string;
  private settings: AppSettings;

  constructor() {
    const userDataPath = app.getPath('userData');
    this.settingsPath = path.join(userDataPath, 'settings.json');
    this.settings = this.loadSettings();
  }

  private loadSettings(): AppSettings {
    try {
      if (fs.existsSync(this.settingsPath)) {
        const data = fs.readFileSync(this.settingsPath, 'utf-8');
        return { ...DEFAULT_SETTINGS, ...JSON.parse(data) };
      }
    } catch (error) {
      console.error('Failed to load settings:', error);
    }
    return { ...DEFAULT_SETTINGS };
  }

  public getSettings(): AppSettings {
    return { ...this.settings };
  }

  public saveSettings(newSettings: Partial<AppSettings>): void {
    this.settings = { ...this.settings, ...newSettings };
    try {
      fs.writeFileSync(this.settingsPath, JSON.stringify(this.settings, null, 2), 'utf-8');
    } catch (error) {
      console.error('Failed to save settings:', error);
    }
  }
}
