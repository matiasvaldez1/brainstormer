'use client';

import { useState, useEffect, useCallback } from 'react';
import { useBrainstormStore } from '@/lib/store';
import { toast } from 'sonner';

export function ConnectionLines() {
  const { cards, connections, viewport, deleteConnection, pendingConnectionSource, isConnecting } = useBrainstormStore();
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [deletedConnection, setDeletedConnection] = useState<{ id: string; sourceId: string; targetId: string; color: string } | null>(null);

  // Track mouse position for connection preview
  useEffect(() => {
    if (!isConnecting || !pendingConnectionSource) return;

    const handleMouseMove = (e: MouseEvent) => {
      // Convert screen coordinates to canvas coordinates
      const canvasX = (e.clientX - viewport.x) / viewport.zoom;
      const canvasY = (e.clientY - viewport.y) / viewport.zoom;
      setMousePos({ x: canvasX, y: canvasY });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [isConnecting, pendingConnectionSource, viewport]);

  // Calculate the center point of a card
  const getCardCenter = useCallback((cardId: string) => {
    const card = cards.find((c) => c.id === cardId);
    if (!card) return null;
    return {
      x: card.x + (card.width || 256) / 2,
      y: card.y + (card.height || 120) / 2,
    };
  }, [cards]);

  // Handle connection deletion with undo
  const handleDeleteConnection = useCallback((conn: typeof connections[0]) => {
    setDeletedConnection(conn);
    deleteConnection(conn.id);

    toast('Connection deleted', {
      action: {
        label: 'Undo',
        onClick: () => {
          // Re-add the connection
          const { addConnection } = useBrainstormStore.getState();
          addConnection(conn.sourceId, conn.targetId, conn.color);
          setDeletedConnection(null);
        },
      },
      duration: 5000,
    });
  }, [deleteConnection]);

  // Get preview line source
  const previewSource = pendingConnectionSource ? getCardCenter(pendingConnectionSource) : null;

  return (
    <svg
      className="absolute inset-0 pointer-events-none"
      style={{
        transform: `translate(${viewport.x}px, ${viewport.y}px) scale(${viewport.zoom})`,
        transformOrigin: '0 0',
      }}
    >
      <defs>
        {/* Arrow marker */}
        <marker
          id="arrowhead"
          markerWidth="10"
          markerHeight="7"
          refX="9"
          refY="3.5"
          orient="auto"
        >
          <polygon points="0 0, 10 3.5, 0 7" fill="#666" />
        </marker>
      </defs>

      {/* Existing connections */}
      {connections.map((conn) => {
        const source = getCardCenter(conn.sourceId);
        const target = getCardCenter(conn.targetId);

        if (!source || !target) return null;

        // Calculate control point for curved line
        const midX = (source.x + target.x) / 2;
        const midY = (source.y + target.y) / 2;
        const dx = target.x - source.x;
        const dy = target.y - source.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const curvature = Math.min(dist * 0.2, 50);

        // Perpendicular offset for curve
        const nx = -dy / dist;
        const ny = dx / dist;
        const ctrlX = midX + nx * curvature;
        const ctrlY = midY + ny * curvature;

        return (
          <g key={conn.id}>
            {/* Clickable wider invisible line */}
            <path
              d={`M ${source.x} ${source.y} Q ${ctrlX} ${ctrlY} ${target.x} ${target.y}`}
              stroke="transparent"
              strokeWidth="20"
              fill="none"
              className="pointer-events-auto cursor-pointer hover:stroke-red-500/20"
              onClick={() => handleDeleteConnection(conn)}
            />
            {/* Visible line */}
            <path
              d={`M ${source.x} ${source.y} Q ${ctrlX} ${ctrlY} ${target.x} ${target.y}`}
              stroke={conn.color}
              strokeWidth="3"
              fill="none"
              strokeDasharray="8,4"
              className="pointer-events-none"
            />
            {/* Connection dots at endpoints */}
            <circle cx={source.x} cy={source.y} r="5" fill={conn.color} />
            <circle cx={target.x} cy={target.y} r="5" fill={conn.color} />
          </g>
        );
      })}

      {/* Connection preview line */}
      {isConnecting && pendingConnectionSource && previewSource && (
        <g className="connection-preview">
          <line
            x1={previewSource.x}
            y1={previewSource.y}
            x2={mousePos.x}
            y2={mousePos.y}
            stroke="#22c55e"
            strokeWidth="2"
            strokeDasharray="5,5"
            className="animate-pulse"
          />
          <circle cx={previewSource.x} cy={previewSource.y} r="6" fill="#22c55e" />
          <circle cx={mousePos.x} cy={mousePos.y} r="4" fill="#22c55e" className="animate-ping" />
        </g>
      )}
    </svg>
  );
}
