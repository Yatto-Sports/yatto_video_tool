import React, { useState, useEffect } from 'react';
import {
  Card,
  Form,
  Switch,
  Button,
  Space,
  Typography,
  Divider,
  Alert,
  Row,
  Col,
  Slider,
  Input,
  message,
} from 'antd';
import {
  SaveOutlined,
  ToolOutlined,
  PictureOutlined,
} from '@ant-design/icons';
import PositionSelector from './PositionSelector';
import WatermarkPreview from './WatermarkPreview';

const { Title, Text, Paragraph } = Typography;

interface SettingsProps {
  settings: {
    watermarkPath?: string;
    enableCompression: boolean;
    outputSuffix: string;
    defaultPosition: { x: number; y: number };
    defaultOpacity: number;
    defaultScale: number;
  };
  onSave: (settings: Partial<typeof Settings.prototype.settings>) => void;
}

const Settings: React.FC<SettingsProps> = ({ settings, onSave }) => {
  const [form] = Form.useForm();
  const [enableCompression, setEnableCompression] = useState(settings.enableCompression);
  const [watermarkPath, setWatermarkPath] = useState<string>(settings.watermarkPath || '');
  const [watermarkPreview, setWatermarkPreview] = useState<string>('');
  const [outputSuffix, setOutputSuffix] = useState(settings.outputSuffix || 'watermark');
  
  // 水印参数
  const [position, setPosition] = useState<{ x: number; y: number }>(settings.defaultPosition);
  const [opacity, setOpacity] = useState<number>(settings.defaultOpacity);
  const [scale, setScale] = useState<number>(settings.defaultScale);

  useEffect(() => {
    form.setFieldsValue({
      enableCompression: settings.enableCompression,
      outputSuffix: settings.outputSuffix || 'watermark',
    });
    setEnableCompression(settings.enableCompression);
    setOutputSuffix(settings.outputSuffix || 'watermark');
    if (settings.watermarkPath) {
      setWatermarkPath(settings.watermarkPath);
      loadWatermarkPreview(settings.watermarkPath);
    }
    // 加载保存的参数
    setPosition(settings.defaultPosition);
    setOpacity(settings.defaultOpacity);
    setScale(settings.defaultScale);
  }, [settings, form]);

  const loadWatermarkPreview = async (path: string) => {
    try {
      setWatermarkPreview(`file://${path}`);
    } catch (error) {
      console.error('加载水印预览失败:', error);
    }
  };

  // 选择水印
  const handleSelectWatermark = async () => {
    try {
      const path = await window.electronAPI.selectWatermark();
      if (path) {
        setWatermarkPath(path);
        loadWatermarkPreview(path);
        await window.electronAPI.saveWatermarkPath(path);
        onSave({ watermarkPath: path });
        message.success('水印已选择并保存');
      }
    } catch (error) {
      message.error('选择水印失败');
    }
  };

  const handleSave = () => {
    const values = form.getFieldsValue();
    onSave({
      enableCompression: values.enableCompression,
      outputSuffix: values.outputSuffix || 'watermark',
      defaultPosition: position,
      defaultOpacity: opacity,
      defaultScale: scale,
    });
  };

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto' }}>
      <Title level={3} style={{ marginBottom: 24 }}>
        <ToolOutlined /> 软件设置
      </Title>

      <Row gutter={24}>
        <Col span={16}>
          {/* 水印图片设置 */}
          <Card title="水印图片" style={{ marginBottom: 24 }}>
            <Space direction="vertical" style={{ width: '100%' }} size="large">
              <div>
                <Text strong style={{ display: 'block', marginBottom: 8 }}>
                  选择水印
                </Text>
                <div
                  className="watermark-upload"
                  onClick={handleSelectWatermark}
                  style={{ cursor: 'pointer', maxWidth: 300 }}
                >
                  {watermarkPreview ? (
                    <img
                      src={watermarkPreview}
                      alt="水印预览"
                      className="watermark-preview"
                    />
                  ) : (
                    <Space direction="vertical">
                      <PictureOutlined style={{ fontSize: 24, color: '#999' }} />
                      <Text type="secondary">点击选择水印图片</Text>
                    </Space>
                  )}
                </div>
                {watermarkPath && (
                  <Text type="secondary" style={{ fontSize: 12, marginTop: 8, display: 'block' }}>
                    已选择: {watermarkPath.split(/[/\\]/).pop()}
                  </Text>
                )}
              </div>

              <Alert
                message="提示"
                description="建议选择透明背景的 PNG 格式图片作为水印，效果更佳。"
                type="info"
                showIcon
              />
            </Space>
          </Card>

          {/* 水印参数设置 */}
          <Card title="水印参数" style={{ marginBottom: 24 }}>
            <Row gutter={24}>
              {/* 左侧：参数调整 */}
              <Col span={12}>
                <Space direction="vertical" style={{ width: '100%' }} size="large">
                  {/* 位置选择 */}
                  <div>
                    <Text strong style={{ display: 'block', marginBottom: 8 }}>
                      默认位置
                    </Text>
                    <PositionSelector value={position} onChange={setPosition} />
                    <Text type="secondary" style={{ fontSize: 12, marginTop: 8, display: 'block' }}>
                      X: {position.x}%, Y: {position.y}%
                    </Text>
                  </div>

                  <Divider />

                  {/* 透明度 */}
                  <div>
                    <Text strong style={{ display: 'block', marginBottom: 8 }}>
                      默认透明度
                    </Text>
                    <div className="slider-container">
                      <Slider
                        min={0.1}
                        max={1}
                        step={0.1}
                        value={opacity}
                        onChange={setOpacity}
                        style={{ flex: 1, maxWidth: 300 }}
                      />
                      <span className="slider-value">{Math.round(opacity * 100)}%</span>
                    </div>
                  </div>

                  {/* 大小 */}
                  <div>
                    <Text strong style={{ display: 'block', marginBottom: 8 }}>
                      默认大小
                    </Text>
                    <div className="slider-container">
                      <Slider
                        min={0.05}
                        max={0.5}
                        step={0.05}
                        value={scale}
                        onChange={setScale}
                        style={{ flex: 1, maxWidth: 300 }}
                      />
                      <span className="slider-value">{Math.round(scale * 100)}%</span>
                    </div>
                  </div>
                </Space>
              </Col>

              {/* 右侧：预览 */}
              <Col span={12}>
                <Text strong style={{ display: 'block', marginBottom: 8 }}>
                  效果预览
                </Text>
                {watermarkPreview ? (
                  <WatermarkPreview
                    watermarkPath={watermarkPreview}
                    position={position}
                    opacity={opacity}
                    scale={scale}
                  />
                ) : (
                  <div style={{ 
                    height: '300px', 
                    background: '#f5f5f5', 
                    borderRadius: 8, 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center' 
                  }}>
                    <Text type="secondary">请先选择水印图片</Text>
                  </div>
                )}
              </Col>
            </Row>
          </Card>

          {/* 输出设置 */}
          <Card title="输出设置" style={{ marginBottom: 24 }}>
            <Form
              form={form}
              layout="vertical"
              initialValues={{
                enableCompression: settings.enableCompression,
              }}
            >
              <Form.Item
                name="enableCompression"
                label="启用视频压制"
                valuePropName="checked"
                extra="开启后会压缩视频文件大小，但可能降低视频质量"
              >
                <Switch
                  checkedChildren="开启"
                  unCheckedChildren="关闭"
                  onChange={setEnableCompression}
                />
              </Form.Item>

              {enableCompression && (
                <Alert
                  message="压制参数"
                  description={
                    <ul style={{ margin: 0, paddingLeft: 20 }}>
                      <li>视频编码: H.264</li>
                      <li>视频码率: 2000kbps</li>
                      <li>音频编码: AAC</li>
                      <li>音频码率: 128kbps</li>
                      <li>预设: medium</li>
                      <li>CRF: 23</li>
                    </ul>
                  }
                  type="info"
                  showIcon
                  style={{ marginTop: 16 }}
                />
              )}

              {!enableCompression && (
                <Alert
                  message="高质量模式"
                  description={
                    <ul style={{ margin: 0, paddingLeft: 20 }}>
                      <li>视频编码: H.264</li>
                      <li>预设: fast</li>
                      <li>CRF: 18 (高质量)</li>
                      <li>保持原始码率</li>
                    </ul>
                  }
                  type="success"
                  showIcon
                  style={{ marginTop: 16 }}
                />
              )}
              
              <Form.Item
                name="outputSuffix"
                label="输出文件后缀"
                extra="处理后的视频文件名会添加此前缀"
              >
                <Input 
                  placeholder="watermark" 
                  style={{ maxWidth: 300 }}
                  onChange={(e) => {
                    const value = e.target.value;
                    setOutputSuffix(value || 'watermark');
                  }}
                />
              </Form.Item>
            </Form>
          </Card>
        </Col>

        <Col span={8}>
          <Card title="使用说明">
            <Space direction="vertical" size="middle">
              <div>
                <Text strong>1. 设置水印</Text>
                <Paragraph type="secondary" style={{ fontSize: 12 }}>
                  在此页面设置水印图片和默认参数
                </Paragraph>
              </div>

              <div>
                <Text strong>2. 添加视频</Text>
                <Paragraph type="secondary" style={{ fontSize: 12 }}>
                  切换到视频处理页面，拖拽或点击添加视频文件
                </Paragraph>
              </div>

              <div>
                <Text strong>3. 调整参数（可选）</Text>
                <Paragraph type="secondary" style={{ fontSize: 12 }}>
                  在视频处理页面可以临时调整水印参数，不会保存到设置
                </Paragraph>
              </div>

              <div>
                <Text strong>4. 开始处理</Text>
                <Paragraph type="secondary" style={{ fontSize: 12 }}>
                  点击开始处理按钮，处理后的视频将保存在原视频目录
                </Paragraph>
              </div>
            </Space>
          </Card>

          <Alert
            message="注意事项"
            description={
              <ul style={{ margin: 0, paddingLeft: 16, fontSize: 12 }}>
                <li>需要安装 FFmpeg 才能正常使用</li>
                <li>处理后的视频文件名会添加 _{outputSuffix} 后缀</li>
                <li>建议使用透明背景的水印图片(PNG格式)</li>
              </ul>
            }
            type="warning"
            showIcon
            style={{ marginTop: 16, marginBottom: 16 }}
          />

          <Button type="primary" icon={<SaveOutlined />} onClick={handleSave} block size="large">
            保存设置
          </Button>
        </Col>
      </Row>
    </div>
  );
};

export default Settings;
