'use client';

import { useBrainstormStore } from '@/lib/store';

export function ConnectionLines() {
  const { cards, connections, viewport, deleteConnection } = useBrainstormStore();

  // Calculate the center point of a card
  const getCardCenter = (cardId: string) => {
    const card = cards.find((c) => c.id === cardId);
    if (!card) return null;
    return {
      x: card.x + (card.width || 256) / 2,
      y: card.y + (card.height || 120) / 2,
    };
  };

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
              className="pointer-events-auto cursor-pointer"
              onClick={() => {
                if (confirm('Delete this connection?')) {
                  deleteConnection(conn.id);
                }
              }}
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
    </svg>
  );
}
