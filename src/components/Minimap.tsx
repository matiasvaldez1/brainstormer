'use client';

import { useCallback, useRef } from 'react';
import { useBrainstormStore } from '@/lib/store';

const MINIMAP_WIDTH = 200;
const MINIMAP_HEIGHT = 150;

export function Minimap() {
  const minimapRef = useRef<HTMLDivElement>(null);
  const { cards, textLabels, viewport, setViewport } = useBrainstormStore();

  // Calculate bounds of all content
  const getBounds = useCallback(() => {
    if (cards.length === 0 && textLabels.length === 0) {
      return { minX: 0, minY: 0, maxX: 1000, maxY: 800 };
    }

    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;

    cards.forEach((card) => {
      minX = Math.min(minX, card.x);
      minY = Math.min(minY, card.y);
      maxX = Math.max(maxX, card.x + (card.width || 256));
      maxY = Math.max(maxY, card.y + (card.height || 120));
    });

    textLabels.forEach((label) => {
      minX = Math.min(minX, label.x);
      minY = Math.min(minY, label.y);
      maxX = Math.max(maxX, label.x + 100);
      maxY = Math.max(maxY, label.y + 30);
    });

    // Add padding
    const padding = 100;
    return {
      minX: minX - padding,
      minY: minY - padding,
      maxX: maxX + padding,
      maxY: maxY + padding,
    };
  }, [cards, textLabels]);

  const bounds = getBounds();
  const contentWidth = bounds.maxX - bounds.minX;
  const contentHeight = bounds.maxY - bounds.minY;

  // Scale to fit minimap
  const scale = Math.min(
    MINIMAP_WIDTH / contentWidth,
    MINIMAP_HEIGHT / contentHeight
  );

  // Current viewport rectangle in minimap coordinates
  const viewportLeft = (-viewport.x / viewport.zoom - bounds.minX) * scale;
  const viewportTop = (-viewport.y / viewport.zoom - bounds.minY) * scale;
  const viewportWidth = (typeof window !== 'undefined' ? window.innerWidth : 1000) / viewport.zoom * scale;
  const viewportHeight = (typeof window !== 'undefined' ? window.innerHeight : 800) / viewport.zoom * scale;

  const handleMinimapClick = useCallback(
    (e: React.MouseEvent) => {
      const rect = minimapRef.current?.getBoundingClientRect();
      if (!rect) return;

      // Get click position in minimap coordinates
      const clickX = e.clientX - rect.left;
      const clickY = e.clientY - rect.top;

      // Convert to canvas coordinates
      const canvasX = clickX / scale + bounds.minX;
      const canvasY = clickY / scale + bounds.minY;

      // Center viewport on click position
      const viewWidth = typeof window !== 'undefined' ? window.innerWidth : 1000;
      const viewHeight = typeof window !== 'undefined' ? window.innerHeight : 800;
      const newX = -canvasX * viewport.zoom + viewWidth / 2;
      const newY = -canvasY * viewport.zoom + viewHeight / 2;

      setViewport({ x: newX, y: newY });
    },
    [scale, bounds, viewport.zoom, setViewport]
  );

  if (cards.length === 0 && textLabels.length === 0) {
    return null;
  }

  return (
    <div
      ref={minimapRef}
      className="absolute bottom-4 left-4 bg-background/90 border-2 border-foreground cursor-pointer overflow-hidden"
      style={{ width: MINIMAP_WIDTH, height: MINIMAP_HEIGHT }}
      onClick={handleMinimapClick}
    >
      {/* Cards */}
      {cards.map((card) => (
        <div
          key={card.id}
          className="absolute"
          style={{
            left: (card.x - bounds.minX) * scale,
            top: (card.y - bounds.minY) * scale,
            width: Math.max(4, (card.width || 256) * scale),
            height: Math.max(3, (card.height || 120) * scale),
            backgroundColor: card.color,
            border: '1px solid rgba(0,0,0,0.3)',
          }}
        />
      ))}

      {/* Text labels as dots */}
      {textLabels.map((label) => (
        <div
          key={label.id}
          className="absolute rounded-full bg-foreground/50"
          style={{
            left: (label.x - bounds.minX) * scale,
            top: (label.y - bounds.minY) * scale,
            width: 4,
            height: 4,
          }}
        />
      ))}

      {/* Viewport indicator */}
      <div
        className="absolute border-2 border-primary bg-primary/20 pointer-events-none"
        style={{
          left: Math.max(0, viewportLeft),
          top: Math.max(0, viewportTop),
          width: Math.min(viewportWidth, MINIMAP_WIDTH - Math.max(0, viewportLeft)),
          height: Math.min(viewportHeight, MINIMAP_HEIGHT - Math.max(0, viewportTop)),
        }}
      />
    </div>
  );
}
