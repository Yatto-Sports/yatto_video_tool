import React, { useState, useEffect, useRef } from 'react';
import { Empty } from 'antd';

interface WatermarkPreviewProps {
  watermarkPath: string;
  position: { x: number; y: number };
  opacity: number;
  scale: number;
}

const WatermarkPreview: React.FC<WatermarkPreviewProps> = ({
  watermarkPath,
  position,
  opacity,
  scale,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerSize, setContainerSize] = useState({ width: 0, height: 0 });
  const [watermarkSize, setWatermarkSize] = useState({ width: 0, height: 0 });

  // 监听容器大小变化
  useEffect(() => {
    const updateSize = () => {
      if (containerRef.current) {
        const { width, height } = containerRef.current.getBoundingClientRect();
        setContainerSize({ width, height });
      }
    };

    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  // 加载水印图片获取尺寸
  useEffect(() => {
    if (watermarkPath) {
      const img = new Image();
      img.onload = () => {
        setWatermarkSize({ width: img.width, height: img.height });
      };
      img.src = watermarkPath;
    }
  }, [watermarkPath]);

  // 计算水印显示尺寸（保持比例）
  const calculateDisplaySize = () => {
    if (containerSize.width === 0 || watermarkSize.width === 0) {
      return { width: 0, height: 0 };
    }

    // 基于容器宽度的比例
    const baseWidth = containerSize.width * scale;
    const aspectRatio = watermarkSize.height / watermarkSize.width;
    
    return {
      width: baseWidth,
      height: baseWidth * aspectRatio,
    };
  };

  // 计算水印位置，确保不会超出容器边界
  // 根据位置类型使用不同的对齐方式：
  // - 中间区域（中上、中心、中下）：使用 X 轴中间对齐
  // - 左边中间、右边中间：使用 Y 轴中间对齐
  // - 中心点：使用 X、Y 轴中间对齐
  // - 角落：使用边缘对齐
  const calculatePosition = () => {
    const displaySize = calculateDisplaySize();
    
    if (containerSize.width === 0 || displaySize.width === 0) {
      return { left: 0, top: 0 };
    }
    
    let x: number;
    let y: number;
    
    // 判断位置类型并应用相应的对齐逻辑
    const isCenterX = position.x === 50;
    const isCenterY = position.y === 50;
    
    if (isCenterX && isCenterY) {
      // 中心点：X 和 Y 都居中
      x = (containerSize.width - displaySize.width) / 2;
      y = (containerSize.height - displaySize.height) / 2;
    } else if (isCenterX) {
      // 中上、中下：X 居中，Y 按百分比
      x = (containerSize.width - displaySize.width) / 2;
      y = (position.y / 100) * containerSize.height;
      // 限制 Y 不超出边界
      const maxY = Math.max(0, containerSize.height - displaySize.height);
      y = Math.min(Math.max(0, y), maxY);
    } else if (isCenterY) {
      // 左中、右中：Y 居中，X 按百分比
      x = (position.x / 100) * containerSize.width;
      y = (containerSize.height - displaySize.height) / 2;
      // 限制 X 不超出边界
      const maxX = Math.max(0, containerSize.width - displaySize.width);
      x = Math.min(Math.max(0, x), maxX);
    } else {
      // 角落位置（左上、右上、左下、右下）：按百分比，但限制在边界内
      x = (position.x / 100) * containerSize.width;
      y = (position.y / 100) * containerSize.height;
      
      // 限制在容器内
      const maxX = Math.max(0, containerSize.width - displaySize.width);
      const maxY = Math.max(0, containerSize.height - displaySize.height);
      
      x = Math.min(Math.max(0, x), maxX);
      y = Math.min(Math.max(0, y), maxY);
    }

    return {
      left: x,
      top: y,
    };
  };

  const displaySize = calculateDisplaySize();
  const pos = calculatePosition();

  if (!watermarkPath) {
    return (
      <div
        ref={containerRef}
        style={{
          width: '100%',
          height: '400px',
          background: '#f5f5f5',
          borderRadius: '8px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Empty description="请先选择水印图片" />
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      style={{
        width: '100%',
        height: '400px',
        background: '#1a1a1a',
        borderRadius: '8px',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* 模拟视频背景 */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            color: 'rgba(255,255,255,0.3)',
            fontSize: '24px',
            fontWeight: 'bold',
          }}
        >
          视频预览区域
        </div>
      </div>

      {/* 网格线（辅助对齐） */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: `
            linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)
          `,
          backgroundSize: '50px 50px',
          pointerEvents: 'none',
        }}
      />

      {/* 水印 */}
      <img
        src={watermarkPath}
        alt="水印"
        style={{
          position: 'absolute',
          left: pos.left,
          top: pos.top,
          width: displaySize.width,
          height: displaySize.height,
          opacity: opacity,
          pointerEvents: 'none',
          userSelect: 'none',
          objectFit: 'contain',
          transform: 'translate(0, 0)',
        }}
      />

      {/* 位置指示器 */}
      <div
        style={{
          position: 'absolute',
          left: pos.left,
          top: pos.top,
          width: displaySize.width,
          height: displaySize.height,
          border: '1px dashed rgba(255,255,255,0.5)',
          pointerEvents: 'none',
        }}
      />
    </div>
  );
};

export default WatermarkPreview;
