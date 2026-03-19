import React from 'react';
import { Tooltip } from 'antd';

interface PositionSelectorProps {
  value: { x: number; y: number };
  onChange: (position: { x: number; y: number }) => void;
}

// 预定义位置选项
const POSITIONS = [
  { x: 5, y: 5, label: '左上' },
  { x: 50, y: 5, label: '中上' },
  { x: 85, y: 5, label: '右上' },
  { x: 5, y: 50, label: '左中' },
  { x: 50, y: 50, label: '中心' },
  { x: 85, y: 50, label: '右中' },
  { x: 5, y: 85, label: '左下' },
  { x: 50, y: 85, label: '中下' },
  { x: 85, y: 85, label: '右下' },
];

const PositionSelector: React.FC<PositionSelectorProps> = ({ value, onChange }) => {
  const isActive = (pos: { x: number; y: number }) => {
    return value.x === pos.x && value.y === pos.y;
  };

  return (
    <div className="position-selector">
      {POSITIONS.map((pos, index) => (
        <Tooltip key={index} title={pos.label}>
          <div
            className={`position-cell ${isActive(pos) ? 'active' : ''}`}
            onClick={() => onChange({ x: pos.x, y: pos.y })}
          >
            {isActive(pos) && (
              <div
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  background: '#fff',
                }}
              />
            )}
          </div>
        </Tooltip>
      ))}
    </div>
  );
};

export default PositionSelector;
