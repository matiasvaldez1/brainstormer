'use client';

import { useState, useCallback } from 'react';
import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { CardGroup as CardGroupType } from '@/types';
import { useBrainstormStore } from '@/lib/store';
import { ChevronDown, ChevronRight, X, GripHorizontal } from 'lucide-react';

interface CardGroupProps {
  group: CardGroupType;
}

export function CardGroup({ group }: CardGroupProps) {
  const { updateCardGroup, deleteCardGroup, ungroupCards, cards, moveSelectedCards } = useBrainstormStore();
  const [isEditing, setIsEditing] = useState(false);
  const [isResizing, setIsResizing] = useState(false);

  const groupCards = cards.filter((c) => c.groupId === group.id);

  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `group-${group.id}`,
    disabled: isResizing || isEditing,
  });

  const style = {
    position: 'absolute' as const,
    left: group.x,
    top: group.y,
    width: group.width,
    height: group.isCollapsed ? 40 : group.height,
    transform: CSS.Transform.toString(transform),
    zIndex: isDragging ? 50 : 0,
  };

  const handleResizeStart = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    setIsResizing(true);

    const startX = e.clientX;
    const startY = e.clientY;
    const startWidth = group.width;
    const startHeight = group.height;

    const handleMouseMove = (moveEvent: MouseEvent) => {
      const newWidth = Math.max(200, startWidth + (moveEvent.clientX - startX));
      const newHeight = Math.max(100, startHeight + (moveEvent.clientY - startY));
      updateCardGroup(group.id, { width: newWidth, height: newHeight });
    };

    const handleMouseUp = () => {
      setIsResizing(false);
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  }, [group.id, group.width, group.height, updateCardGroup]);

  const toggleCollapse = useCallback(() => {
    updateCardGroup(group.id, { isCollapsed: !group.isCollapsed });
  }, [group.id, group.isCollapsed, updateCardGroup]);

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`rounded-lg border-2 border-dashed border-foreground/30 ${isDragging ? 'opacity-70' : ''} group`}
    >
      {/* Header */}
      <div
        className="flex items-center gap-2 px-2 py-1 rounded-t-lg cursor-grab active:cursor-grabbing"
        style={{ backgroundColor: group.color }}
        {...(isResizing || isEditing ? {} : { ...listeners, ...attributes })}
      >
        <button
          onClick={toggleCollapse}
          className="p-0.5 hover:bg-black/10 rounded"
        >
          {group.isCollapsed ? (
            <ChevronRight className="w-4 h-4" />
          ) : (
            <ChevronDown className="w-4 h-4" />
          )}
        </button>

        {isEditing ? (
          <input
            autoFocus
            value={group.label}
            onChange={(e) => updateCardGroup(group.id, { label: e.target.value })}
            onBlur={() => setIsEditing(false)}
            onKeyDown={(e) => e.key === 'Enter' && setIsEditing(false)}
            className="flex-1 bg-transparent border-b border-foreground outline-none text-sm retro"
            onClick={(e) => e.stopPropagation()}
          />
        ) : (
          <span
            className="flex-1 text-sm retro cursor-text"
            onDoubleClick={() => setIsEditing(true)}
          >
            {group.label}
          </span>
        )}

        <span className="text-xs text-muted-foreground">
          {groupCards.length} cards
        </span>

        <button
          onClick={() => ungroupCards(group.id)}
          className="p-0.5 hover:bg-black/10 rounded opacity-0 group-hover:opacity-100 transition-opacity"
          title="Ungroup"
        >
          <X className="w-3 h-3" />
        </button>
      </div>

      {/* Content area - only shown when not collapsed */}
      {!group.isCollapsed && (
        <div
          className="relative w-full h-full pointer-events-none"
          style={{
            backgroundColor: `${group.color}20`,
            height: group.height - 40,
          }}
        />
      )}

      {/* Resize handle */}
      {!group.isCollapsed && (
        <div
          className="absolute bottom-0 right-0 w-4 h-4 cursor-se-resize opacity-0 group-hover:opacity-100 transition-opacity"
          onMouseDown={handleResizeStart}
        >
          <GripHorizontal className="w-3 h-3 rotate-[-45deg] text-foreground/50" />
        </div>
      )}
    </div>
  );
}
