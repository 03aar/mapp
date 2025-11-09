import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { Scene, Entity, Arrow } from '@/lib/types';

interface SceneCompositionProps {
  scene: Scene;
}

const EntityComponent: React.FC<{
  entity: Entity;
  isVisible: boolean;
  isHighlighted: boolean;
}> = ({ entity, isVisible, isHighlighted }) => {
  const frame = useCurrentFrame();
  const opacity = isVisible ? 1 : 0.15;
  const scale = isHighlighted ? 1.05 : 1;

  return (
    <g
      transform={`translate(${entity.x}, ${entity.y})`}
      style={{
        opacity,
        transform: `scale(${scale})`,
        transition: 'all 0.5s ease',
      }}
    >
      <rect
        width="180"
        height="100"
        rx="12"
        fill="white"
        stroke={isHighlighted ? '#000' : '#e5e7eb'}
        strokeWidth={isHighlighted ? '4' : '2'}
      />
      <text
        x="90"
        y="50"
        textAnchor="middle"
        fontSize="42"
        dominantBaseline="middle"
      >
        {entity.emoji}
      </text>
      <text
        x="90"
        y="85"
        textAnchor="middle"
        fill="#000"
        fontSize="18"
        fontWeight="600"
        dominantBaseline="middle"
      >
        {entity.label}
      </text>
    </g>
  );
};

const ArrowComponent: React.FC<{
  arrow: Arrow;
  fromEntity: Entity;
  toEntity: Entity;
  isAnimating: boolean;
}> = ({ arrow, fromEntity, toEntity, isAnimating }) => {
  const frame = useCurrentFrame();

  const startX = fromEntity.x + 180;
  const startY = fromEntity.y + 50;
  const endX = toEntity.x;
  const endY = toEntity.y + 50;

  const progress = isAnimating
    ? interpolate(frame % 30, [0, 30], [0, 1], {
        extrapolateRight: 'clamp',
      })
    : 0;

  return (
    <g>
      <defs>
        <marker
          id={`arrowhead-${arrow.from}-${arrow.to}`}
          markerWidth="12"
          markerHeight="12"
          refX="11"
          refY="4"
          orient="auto"
        >
          <polygon
            points="0 0, 12 4, 0 8"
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
        strokeWidth={isAnimating ? '4' : '3'}
        markerEnd={`url(#arrowhead-${arrow.from}-${arrow.to})`}
        strokeDasharray={isAnimating ? `${progress * 100} 100` : '0'}
      />
      {arrow.label && (
        <text
          x={(startX + endX) / 2}
          y={(startY + endY) / 2 - 15}
          fill={isAnimating ? '#000' : '#9ca3af'}
          fontSize="16"
          fontWeight={isAnimating ? '600' : '400'}
          textAnchor="middle"
        >
          {arrow.label}
        </text>
      )}
    </g>
  );
};

export const SceneComposition: React.FC<SceneCompositionProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Calculate which beat we're in
  let currentBeat = 0;
  let elapsedFrames = 0;

  for (let i = 0; i < scene.beats.length; i++) {
    const beatDuration = scene.beats[i].duration * fps;
    if (frame < elapsedFrames + beatDuration) {
      currentBeat = i;
      break;
    }
    elapsedFrames += beatDuration;
  }

  const beat = scene.beats[currentBeat] || scene.beats[0];

  return (
    <AbsoluteFill style={{ backgroundColor: 'white' }}>
      {/* Title */}
      <div
        style={{
          position: 'absolute',
          top: 60,
          left: 0,
          right: 0,
          textAlign: 'center',
          fontSize: 48,
          fontWeight: 'bold',
          color: '#000',
        }}
      >
        {scene.title}
      </div>

      {/* Canvas */}
      <div
        style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
        }}
      >
        <svg width="1600" height="800">
          {/* Render arrows */}
          {scene.arrows.map((arrow) => {
            const fromEntity = scene.entities.find((e) => e.id === arrow.from);
            const toEntity = scene.entities.find((e) => e.id === arrow.to);
            if (!fromEntity || !toEntity) return null;

            const isAnimating = beat?.animate?.includes(
              `${arrow.from}->${arrow.to}`
            );

            return (
              <ArrowComponent
                key={`${arrow.from}-${arrow.to}`}
                arrow={arrow}
                fromEntity={fromEntity}
                toEntity={toEntity}
                isAnimating={isAnimating}
              />
            );
          })}

          {/* Render entities */}
          {scene.entities.map((entity) => {
            const isVisible = beat?.show?.includes(entity.id);
            const isHighlighted = beat?.animate?.includes(entity.id);

            return (
              <EntityComponent
                key={entity.id}
                entity={entity}
                isVisible={isVisible}
                isHighlighted={isHighlighted}
              />
            );
          })}
        </svg>
      </div>

      {/* Narration */}
      <div
        style={{
          position: 'absolute',
          bottom: 80,
          left: 0,
          right: 0,
          padding: '0 120px',
          textAlign: 'center',
        }}
      >
        <div
          style={{
            backgroundColor: '#f9fafb',
            border: '2px solid #e5e7eb',
            borderRadius: 12,
            padding: '24px 32px',
            fontSize: 24,
            color: '#000',
          }}
        >
          {beat?.narration}
        </div>
      </div>
    </AbsoluteFill>
  );
};
