import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
  Row,
  Col,
  Card,
  Button,
  List,
  Progress,
  message,
  Typography,
  Space,
  Tag,
  Tooltip,
  Alert,
} from 'antd';
import {
  InboxOutlined,
  DeleteOutlined,
  PlayCircleOutlined,
  SettingOutlined,
  FolderOpenOutlined,
} from '@ant-design/icons';
import type { ElectronAPI } from '../../main/preload';

const { Title, Text } = Typography;

interface VideoProcessorProps {
  settings: {
    watermarkPath?: string;
    enableCompression: boolean;
    outputSuffix: string;
    defaultPosition: { x: number; y: number };
    defaultOpacity: number;
    defaultScale: number;
  };
  onOpenSettings: () => void;
}

interface VideoFile {
  path: string;
  name: string;
  status: 'pending' | 'processing' | 'completed' | 'error';
  progress: number;
}

const VideoProcessor: React.FC<VideoProcessorProps> = ({ settings, onOpenSettings }) => {
  const [videos, setVideos] = useState<VideoFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const dropZoneRef = useRef<HTMLDivElement>(null);

  // 拖拽处理
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const files = Array.from(e.dataTransfer.files);
    const videoFiles = files.filter(file => 
      file.type.startsWith('video/') || 
      /\.(mp4|avi|mov|mkv|flv|wmv|webm)$/i.test(file.name)
    );

    if (videoFiles.length === 0) {
      message.warning('请拖入视频文件');
      return;
    }

    const newVideos: VideoFile[] = videoFiles.map(file => ({
      path: (file as any).path || file.name,
      name: file.name,
      status: 'pending',
      progress: 0,
    }));

    setVideos(prev => [...prev, ...newVideos]);
  }, []);

  // 选择视频文件
  const handleSelectVideos = async () => {
    try {
      const paths = await window.electronAPI.selectVideo();
      if (paths.length > 0) {
        const newVideos: VideoFile[] = paths.map(path => ({
          path,
          name: path.split(/[/\\]/).pop() || path,
          status: 'pending',
          progress: 0,
        }));
        setVideos(prev => [...prev, ...newVideos]);
      }
    } catch (error) {
      message.error('选择视频失败');
    }
  };

  // 删除视频
  const handleRemoveVideo = (index: number) => {
    setVideos(prev => prev.filter((_, i) => i !== index));
  };

  // 清空列表
  const handleClearVideos = () => {
    setVideos([]);
  };

  // 打开文件所在文件夹
  const handleOpenFolder = async (videoPath: string) => {
    try {
      // 生成输出文件路径（带 _watermark 后缀）
      const parsedPath = videoPath.replace(/\\/g, '/').split('/');
      const fileName = parsedPath.pop() || '';
      const dirPath = parsedPath.join('/');
      const nameParts = fileName.split('.');
      const ext = nameParts.pop() || '';
      const name = nameParts.join('.');
      const outputPath = `${dirPath}/${name}_${settings.outputSuffix}.${ext}`;
      
      await window.electronAPI.openFolder(outputPath);
    } catch (error) {
      message.error('打开文件夹失败');
    }
  };

  // 开始处理
  const handleProcess = async () => {
    if (videos.length === 0) {
      message.warning('请先添加视频文件');
      return;
    }

    if (!settings.watermarkPath) {
      message.warning('请先在设置页面选择水印图片');
      return;
    }

    setIsProcessing(true);

    // 重置所有视频状态
    setVideos(prev => prev.map(v => ({ ...v, status: 'pending', progress: 0 })));

    // 设置进度监听
    const unsubscribe = window.electronAPI.onProcessingProgress((data) => {
      setVideos(prev => prev.map(v => {
        if (v.path === data.videoPath) {
          return {
            ...v,
            status: data.progress >= 100 ? 'completed' : 'processing',
            progress: data.progress,
          };
        }
        return v;
      }));
    });

    try {
      const pendingVideos = videos.filter(v => v.status === 'pending');
      const result = await window.electronAPI.processVideos({
        videoPaths: pendingVideos.map(v => v.path),
        watermarkPath: settings.watermarkPath!,
        position: settings.defaultPosition,
        opacity: settings.defaultOpacity,
        scale: settings.defaultScale,
        outputSuffix: settings.outputSuffix,
      });

      if (result.success) {
        message.success('视频处理完成');
      } else {
        message.error(`处理失败: ${result.error}`);
      }
    } catch (error) {
      message.error('处理过程出错');
    } finally {
      unsubscribe();
      setIsProcessing(false);
    }
  };

  const getStatusTag = (status: VideoFile['status']) => {
    switch (status) {
      case 'pending':
        return <Tag>等待中</Tag>;
      case 'processing':
        return <Tag color="processing">处理中</Tag>;
      case 'completed':
        return <Tag color="success">已完成</Tag>;
      case 'error':
        return <Tag color="error">失败</Tag>;
      default:
        return null;
    }
  };

  return (
    <div style={{ height: '100%' }}>
      <Row gutter={24} style={{ height: '100%' }}>
        {/* 左侧：视频列表和拖拽区域 */}
        <Col span={14} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* 拖拽区域 */}
          <Card>
            <div
              ref={dropZoneRef}
              className={`drop-zone ${isDragging ? 'drag-over' : ''}`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={handleSelectVideos}
              style={{ cursor: 'pointer' }}
            >
              <div className="drop-zone-content">
                <InboxOutlined className="drop-zone-icon" />
                <p style={{ fontSize: '16px', marginBottom: '8px' }}>
                  点击或拖拽视频到此处
                </p>
                <p style={{ color: '#999', fontSize: '14px' }}>
                  支持 MP4、AVI、MOV、MKV 等格式
                </p>
              </div>
            </div>
          </Card>

          {/* 视频列表 */}
          <Card
            title={`视频列表 (${videos.length})`}
            extra={
              videos.length > 0 && (
                <Button 
                  type="link" 
                  danger 
                  icon={<DeleteOutlined />}
                  onClick={handleClearVideos}
                  disabled={isProcessing}
                >
                  清空
                </Button>
              )
            }
            style={{ flex: 1, overflow: 'auto' }}
          >
            {videos.length === 0 ? (
              <div style={{ textAlign: 'center', color: '#999', padding: '40px 0' }}>
                <Text type="secondary">暂无视频文件</Text>
              </div>
            ) : (
              <List
                dataSource={videos}
                renderItem={(video, index) => (
                  <List.Item
                    actions={[
                      getStatusTag(video.status),
                      video.status === 'completed' && (
                        <Button
                          type="text"
                          icon={<FolderOpenOutlined />}
                          onClick={() => handleOpenFolder(video.path)}
                          title="打开文件所在文件夹"
                          size="small"
                        />
                      ),
                      <Button
                        type="text"
                        danger
                        icon={<DeleteOutlined />}
                        onClick={() => handleRemoveVideo(index)}
                        disabled={isProcessing}
                        size="small"
                      />,
                    ]}
                  >
                    <List.Item.Meta
                      title={
                        <Tooltip title={video.name}>
                          <Text ellipsis style={{ maxWidth: 200 }}>
                            {video.name}
                          </Text>
                        </Tooltip>
                      }
                      description={
                        video.status === 'processing' && (
                          <Progress percent={video.progress} size="small" />
                        )
                      }
                    />
                  </List.Item>
                )}
              />
            )}
          </Card>
        </Col>

        {/* 右侧：操作面板 */}
        <Col span={10}>
          <Card title="处理设置" style={{ height: '100%' }}>
            <Space direction="vertical" style={{ width: '100%' }} size="large">
              {!settings.watermarkPath ? (
                <Alert
                  message="未设置水印"
                  description="请先设置水印图片和参数后再处理视频"
                  type="warning"
                  showIcon
                  action={
                    <Button type="primary" onClick={onOpenSettings}>
                      去设置
                    </Button>
                  }
                />
              ) : (
                <>
                  <div style={{ padding: 16, background: '#f5f5f5', borderRadius: 8 }}>
                    <Text strong style={{ display: 'block', marginBottom: 12 }}>
                      当前水印设置
                    </Text>
                    <Space direction="vertical" style={{ width: '100%' }}>
                      <Text>水印文件: {settings.watermarkPath.split(/[/\\]/).pop()}</Text>
                      <Text>位置: X {settings.defaultPosition.x}%, Y {settings.defaultPosition.y}%</Text>
                      <Text>透明度: {Math.round(settings.defaultOpacity * 100)}%</Text>
                      <Text>大小: {Math.round(settings.defaultScale * 100)}%</Text>
                      <Text>压制: {settings.enableCompression ? '开启' : '关闭'}</Text>
                    </Space>
                  </div>

                  <Button
                    icon={<SettingOutlined />}
                    onClick={onOpenSettings}
                    block
                  >
                    修改水印设置
                  </Button>

                  <Button
                    type="primary"
                    size="large"
                    icon={<PlayCircleOutlined />}
                    onClick={handleProcess}
                    loading={isProcessing}
                    disabled={videos.length === 0}
                    block
                  >
                    {isProcessing ? '处理中...' : '开始处理'}
                  </Button>
                </>
              )}
            </Space>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default VideoProcessor;
