import React from 'react';
import Draggable, { DraggableData, DraggableEvent } from 'react-draggable';
import { Entity } from '@/lib/types';
import { useSceneStore } from '@/lib/store';

interface DraggableEntityProps {
  entity: Entity;
  isVisible: boolean;
  isHighlighted: boolean;
  isEditMode: boolean;
}

export const DraggableEntity: React.FC<DraggableEntityProps> = ({
  entity,
  isVisible,
  isHighlighted,
  isEditMode,
}) => {
  const updateEntity = useSceneStore((state) => state.updateEntity);

  const handleDrag = (e: DraggableEvent, data: DraggableData) => {
    if (isEditMode) {
      updateEntity(entity.id, {
        x: data.x,
        y: data.y,
      });
    }
  };

  return (
    <Draggable
      position={{ x: entity.x, y: entity.y }}
      onStop={handleDrag}
      disabled={!isEditMode}
    >
      <g
        style={{
          opacity: isVisible ? 1 : 0.15,
          transition: 'opacity 0.5s ease',
          cursor: isEditMode ? 'move' : 'default',
        }}
        className={isHighlighted ? 'animate-pulse-border' : ''}
      >
        <rect
          width="180"
          height="100"
          rx="8"
          fill="white"
          stroke={isHighlighted ? '#000' : '#e5e7eb'}
          strokeWidth={isHighlighted ? '3' : '2'}
          style={{ transition: 'all 0.4s ease' }}
        />
        <text
          x="90"
          y="45"
          textAnchor="middle"
          fontSize="36"
          style={{ pointerEvents: 'none' }}
        >
          {entity.emoji}
        </text>
        <text
          x="90"
          y="78"
          textAnchor="middle"
          fill="#000"
          fontSize="15"
          fontWeight="600"
          style={{ pointerEvents: 'none' }}
        >
          {entity.label}
        </text>
      </g>
    </Draggable>
  );
};
