import React, { useState } from 'react';
import { Play, Download, Loader, Edit, Eye } from 'lucide-react';
import { useSceneStore } from '@/lib/store';
import { Arrow } from './Arrow';
import { Entity } from '@/lib/types';

interface MapCanvasProps {
  isEditMode: boolean;
  onToggleEditMode: () => void;
}

export const MapCanvas: React.FC<MapCanvasProps> = ({
  isEditMode,
  onToggleEditMode,
}) => {
  const {
    scene,
    isPlaying,
    currentBeat,
    isExporting,
    setIsPlaying,
    setCurrentBeat,
    setIsExporting,
    updateEntity,
  } = useSceneStore();

  const [draggedEntity, setDraggedEntity] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

  if (!scene) return null;

  const playAnimation = () => {
    setIsPlaying(true);
    setCurrentBeat(0);

    let beatIndex = 0;
    const interval = setInterval(() => {
      beatIndex++;
      if (beatIndex >= scene.beats.length) {
        clearInterval(interval);
        setIsPlaying(false);
        setCurrentBeat(0);
      } else {
        setCurrentBeat(beatIndex);
      }
    }, 2000);
  };

  const handleExportVideo = async () => {
    setIsExporting(true);
    try {
      const response = await fetch('/api/export-video', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scene }),
      });

      const data = await response.json();

      if (response.ok) {
        // Download the video
        const link = document.createElement('a');
        link.href = data.videoUrl;
        link.download = `${scene.title.replace(/\s+/g, '-').toLowerCase()}.mp4`;
        link.click();
        alert('Video exported successfully!');
      } else {
        alert(data.error || 'Failed to export video');
      }
    } catch (error) {
      console.error('Export error:', error);
      alert('Failed to export video. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleMouseDown = (e: React.MouseEvent<SVGGElement>, entityId: string) => {
    if (!isEditMode) return;

    const entity = scene.entities.find((e) => e.id === entityId);
    if (!entity) return;

    const svg = e.currentTarget.ownerSVGElement;
    if (!svg) return;

    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const svgP = pt.matrixTransform(svg.getScreenCTM()?.inverse());

    setDraggedEntity(entityId);
    setDragOffset({
      x: svgP.x - entity.x,
      y: svgP.y - entity.y,
    });
  };

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!draggedEntity || !isEditMode) return;

    const svg = e.currentTarget;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const svgP = pt.matrixTransform(svg.getScreenCTM()?.inverse());

    updateEntity(draggedEntity, {
      x: svgP.x - dragOffset.x,
      y: svgP.y - dragOffset.y,
    });
  };

  const handleMouseUp = () => {
    setDraggedEntity(null);
  };

  const beat = scene.beats[currentBeat];

  return (
    <div className="border-2 border-gray-200 rounded-lg overflow-hidden">
      {/* Canvas Header */}
      <div className="bg-gray-50 px-6 py-4 border-b border-gray-200 flex items-center justify-between">
        <h3 className="font-semibold text-lg">{scene.title}</h3>
        <div className="flex items-center gap-3">
          <button
            onClick={onToggleEditMode}
            className={`px-4 py-2 rounded text-sm font-medium transition-colors flex items-center gap-2 ${
              isEditMode
                ? 'bg-black text-white'
                : 'border border-gray-300 hover:bg-gray-50'
            }`}
          >
            {isEditMode ? <Eye size={14} /> : <Edit size={14} />}
            {isEditMode ? 'View Mode' : 'Edit Mode'}
          </button>
          <button
            onClick={playAnimation}
            disabled={isPlaying}
            className="px-5 py-2 bg-black text-white rounded text-sm font-medium hover:bg-gray-800 disabled:opacity-40 transition-colors flex items-center gap-2"
          >
            <Play size={14} />
            {isPlaying ? 'Playing' : 'Play'}
          </button>
          <button
            onClick={handleExportVideo}
            disabled={isExporting}
            className="px-5 py-2 border border-gray-300 rounded text-sm font-medium hover:bg-gray-50 transition-colors flex items-center gap-2 disabled:opacity-40"
          >
            {isExporting ? (
              <>
                <Loader size={14} className="animate-spin" />
                Exporting...
              </>
            ) : (
              <>
                <Download size={14} />
                Export MP4
              </>
            )}
          </button>
        </div>
      </div>

      {/* Canvas Area */}
      <div className="bg-white p-12">
        <svg
          width="1000"
          height="400"
          className="mx-auto"
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
        >
          {/* Arrows */}
          {scene.arrows.map((arrow) => {
            const fromEntity = scene.entities.find((e) => e.id === arrow.from);
            const toEntity = scene.entities.find((e) => e.id === arrow.to);
            if (!fromEntity || !toEntity) return null;

            const isAnimating = beat?.animate?.includes(
              `${arrow.from}->${arrow.to}`
            );

            return (
              <Arrow
                key={`${arrow.from}-${arrow.to}`}
                arrow={arrow}
                fromEntity={fromEntity}
                toEntity={toEntity}
                isAnimating={isAnimating}
              />
            );
          })}

          {/* Entities */}
          {scene.entities.map((entity) => {
            const isVisible = beat?.show?.includes(entity.id);
            const isHighlighted = beat?.animate?.includes(entity.id);

            return (
              <g
                key={entity.id}
                transform={`translate(${entity.x}, ${entity.y})`}
                onMouseDown={(e) => handleMouseDown(e, entity.id)}
                style={{
                  opacity: isVisible ? 1 : 0.15,
                  transition: 'opacity 0.5s ease',
                  cursor: isEditMode ? 'move' : 'default',
                }}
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
            );
          })}
        </svg>
      </div>

      {/* Timeline */}
      <div className="bg-gray-50 px-6 py-5 border-t border-gray-200">
        <div className="flex items-center gap-2 mb-3">
          <span className="text-sm font-medium">Timeline</span>
          <span className="text-xs text-gray-500">
            Beat {currentBeat + 1} / {scene.beats.length}
          </span>
        </div>
        <div className="grid gap-2 mb-4" style={{ gridTemplateColumns: `repeat(${scene.beats.length}, 1fr)` }}>
          {scene.beats.map((beat, i) => (
            <div
              key={i}
              onClick={() => !isPlaying && setCurrentBeat(i)}
              className={`h-10 rounded flex items-center justify-center text-sm font-medium transition-all cursor-pointer ${
                i === currentBeat
                  ? 'bg-black text-white'
                  : i < currentBeat
                  ? 'bg-gray-300 text-gray-700'
                  : 'bg-gray-200 text-gray-500 hover:bg-gray-250'
              }`}
            >
              {i + 1}
            </div>
          ))}
        </div>
        <div className="bg-white border border-gray-200 rounded p-4">
          <div className="text-sm">
            <span className="font-semibold">Narration: </span>
            <span className="text-gray-700">{beat?.narration}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
