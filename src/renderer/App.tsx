import React, { useState, useEffect, useCallback } from 'react';
import { Layout, message, Tabs } from 'antd';
import { VideoCameraOutlined, SettingOutlined } from '@ant-design/icons';
import VideoProcessor from './components/VideoProcessor';
import Settings from './components/Settings';
import type { ElectronAPI } from '../main/preload';

declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}

const { Content, Header } = Layout;

interface AppSettings {
  watermarkPath?: string;
  enableCompression: boolean;
  outputSuffix: string;
  defaultPosition: { x: number; y: number };
  defaultOpacity: number;
  defaultScale: number;
}

const App: React.FC = () => {
  const [settings, setSettings] = useState<AppSettings>({
    enableCompression: false,
    outputSuffix: 'watermark',
    defaultPosition: { x: 20, y: 20 },
    defaultOpacity: 0.8,
    defaultScale: 0.15,
  });
  const [activeTab, setActiveTab] = useState('process');

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const savedSettings = await window.electronAPI.getSettings();
      setSettings(prev => ({
        ...prev,
        ...savedSettings,
        defaultPosition: savedSettings.defaultPosition || prev.defaultPosition,
        defaultOpacity: savedSettings.defaultOpacity ?? prev.defaultOpacity,
      }));
    } catch (error) {
      message.error('加载设置失败');
    }
  };

  const handleSaveSettings = useCallback(async (newSettings: Partial<AppSettings>) => {
    try {
      const updatedSettings = { ...settings, ...newSettings };
      await window.electronAPI.saveSettings(updatedSettings);
      setSettings(updatedSettings);
      message.success('设置已保存');
    } catch (error) {
      message.error('保存设置失败');
    }
  }, [settings]);

  const handleOpenSettings = useCallback(() => {
    setActiveTab('settings');
  }, []);

  const items = [
    {
      key: 'process',
      label: (
        <span>
          <VideoCameraOutlined />
          视频处理
        </span>
      ),
      children: <VideoProcessor settings={settings} onOpenSettings={handleOpenSettings} />,
    },
    {
      key: 'settings',
      label: (
        <span>
          <SettingOutlined />
          设置
        </span>
      ),
      children: <Settings settings={settings} onSave={handleSaveSettings} />,
    },
  ];

  return (
    <Layout className="app-container">
      <Content style={{ padding: '24px', overflow: 'auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '20px' }}>
          <h1 style={{ margin: 0, fontSize: '24px', fontWeight: 600 }}>Yatto视频处理工具</h1>
        </div>
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          items={items}
          style={{ height: '100%' }}
        />
      </Content>
    </Layout>
  );
};

export default App;
