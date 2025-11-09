import React from 'react';
import { Arrow as ArrowType, Entity } from '@/lib/types';

interface ArrowProps {
  arrow: ArrowType;
  fromEntity: Entity;
  toEntity: Entity;
  isAnimating: boolean;
}

export const Arrow: React.FC<ArrowProps> = ({
  arrow,
  fromEntity,
  toEntity,
  isAnimating,
}) => {
  const startX = fromEntity.x + 180;
  const startY = fromEntity.y + 50;
  const endX = toEntity.x;
  const endY = toEntity.y + 50;

  return (
    <g>
      <defs>
        <marker
          id={`arrowhead-${arrow.from}-${arrow.to}`}
          markerWidth="10"
          markerHeight="10"
          refX="9"
          refY="3"
          orient="auto"
        >
          <polygon
            points="0 0, 10 3, 0 6"
            fill={isAnimating ? '#000' : '#d1d5db'}
          />
        </marker>
      </defs>
      <line
        x1={startX}
        y1={startY}
        x2={endX}
        y2={endY}
        stroke={isAnimating ? '#000' : '#d1d5db'}
        strokeWidth={isAnimating ? '3' : '2'}
        markerEnd={`url(#arrowhead-${arrow.from}-${arrow.to})`}
        style={{
          transition: 'all 0.4s ease',
        }}
      />
      {arrow.label && (
        <text
          x={(startX + endX) / 2}
          y={(startY + endY) / 2 - 12}
          fill={isAnimating ? '#000' : '#9ca3af'}
          fontSize="13"
          fontWeight={isAnimating ? '600' : '400'}
          textAnchor="middle"
          style={{ transition: 'all 0.4s ease' }}
        >
          {arrow.label}
        </text>
      )}
    </g>
  );
};
