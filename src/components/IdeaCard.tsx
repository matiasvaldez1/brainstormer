'use client';

import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { IdeaCard as IdeaCardType, CARD_COLORS, TEXT_COLORS } from '@/types';
import { useBrainstormStore } from '@/lib/store';
import { Badge } from '@/components/ui/8bit/badge';
import { Sparkles, X, Palette, Type, GripHorizontal, Pencil, Copy, Expand, Loader2 } from 'lucide-react';
import { useState, useCallback } from 'react';
import { CardEditDialog } from './CardEditDialog';
import { toast } from 'sonner';

interface IdeaCardProps {
  card: IdeaCardType;
}

export function IdeaCard({ card }: IdeaCardProps) {
  const {
    selectedCardIds,
    selectCard,
    toggleCardSelection,
    updateCard,
    deleteCard,
    duplicateCard,
    addMultipleCards,
    isConnecting,
    pendingConnectionSource,
    setPendingConnectionSource,
    addConnection,
    setIsConnecting,
  } = useBrainstormStore();
  const [showColors, setShowColors] = useState(false);
  const [showTextColors, setShowTextColors] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [resizeSize, setResizeSize] = useState<{ width: number; height: number } | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [isExpanding, setIsExpanding] = useState(false);
  const isSelected = selectedCardIds.includes(card.id);

  const handleExpand = useCallback(async () => {
    setIsExpanding(true);
    try {
      const response = await fetch('/api/ai/expand', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: card.title, description: card.description }),
      });

      if (!response.ok) throw new Error('Failed to expand');

      const data = await response.json();
      if (data.ideas && Array.isArray(data.ideas)) {
        // Position sub-ideas in a semi-circle below the card
        const startAngle = Math.PI / 6;
        const endAngle = Math.PI * 5 / 6;
        const radius = 250;
        const angleStep = (endAngle - startAngle) / (data.ideas.length - 1);

        addMultipleCards(
          data.ideas.map((idea: { title: string; description: string }, index: number) => ({
            title: idea.title,
            description: idea.description,
            isAIGenerated: true,
            parentId: card.id,
            x: card.x + (card.width || 256) / 2 + Math.cos(startAngle + angleStep * index) * radius - 128,
            y: card.y + (card.height || 120) + Math.sin(startAngle + angleStep * index) * radius,
          }))
        );

        // Add connections from parent to children
        toast.success(`Expanded into ${data.ideas.length} sub-ideas!`);
      }
    } catch (error) {
      console.error('Expand error:', error);
      toast.error('Failed to expand idea');
    } finally {
      setIsExpanding(false);
    }
  }, [card, addMultipleCards]);
  const isPendingSource = pendingConnectionSource === card.id;

  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: card.id,
    disabled: isResizing || isEditing,
  });

  const style = {
    position: 'absolute' as const,
    left: card.x,
    top: card.y,
    transform: CSS.Transform.toString(transform),
    zIndex: isDragging ? 1000 : isSelected ? 100 : 1,
    width: card.width || 256,
    minHeight: card.height || 120,
  };

  const handleResizeStart = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    setIsResizing(true);
    setResizeSize({ width: card.width || 256, height: card.height || 120 });

    const startX = e.clientX;
    const startY = e.clientY;
    const startWidth = card.width || 256;
    const startHeight = card.height || 120;

    const handleMouseMove = (moveEvent: MouseEvent) => {
      // Get current zoom level to compensate
      const zoom = useBrainstormStore.getState().viewport.zoom;
      const newWidth = Math.max(180, Math.round(startWidth + (moveEvent.clientX - startX) / zoom));
      const newHeight = Math.max(80, Math.round(startHeight + (moveEvent.clientY - startY) / zoom));
      setResizeSize({ width: newWidth, height: newHeight });
      updateCard(card.id, { width: newWidth, height: newHeight });
    };

    const handleMouseUp = () => {
      setIsResizing(false);
      setResizeSize(null);
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  }, [card.id, card.width, card.height, updateCard]);

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`
        cursor-grab active:cursor-grabbing group
        ${isDragging ? 'opacity-80' : ''}
        ${isResizing ? 'cursor-se-resize' : ''}
      `}
      onClick={(e) => {
        e.stopPropagation();
        if (isConnecting) {
          if (pendingConnectionSource === null) {
            setPendingConnectionSource(card.id);
          } else if (pendingConnectionSource !== card.id) {
            addConnection(pendingConnectionSource, card.id);
            setPendingConnectionSource(null);
            setIsConnecting(false);
          }
        } else if (e.shiftKey || e.ctrlKey || e.metaKey) {
          // Multi-select with Shift/Ctrl/Cmd
          toggleCardSelection(card.id);
        } else {
          selectCard(card.id);
        }
      }}
      {...(isResizing || isEditing ? {} : { ...listeners, ...attributes })}
    >
      {/* Pixel card container */}
      <div
        className="relative p-4 h-full"
        style={{ backgroundColor: card.color }}
      >
        {/* Pixel border */}
        <div className="absolute -top-1.5 left-1.5 right-1.5 h-1.5 bg-foreground" />
        <div className="absolute -bottom-1.5 left-1.5 right-1.5 h-1.5 bg-foreground" />
        <div className="absolute top-1.5 bottom-1.5 -left-1.5 w-1.5 bg-foreground" />
        <div className="absolute top-1.5 bottom-1.5 -right-1.5 w-1.5 bg-foreground" />
        <div className="absolute top-0 left-0 size-1.5 bg-foreground" />
        <div className="absolute top-0 right-0 size-1.5 bg-foreground" />
        <div className="absolute bottom-0 left-0 size-1.5 bg-foreground" />
        <div className="absolute bottom-0 right-0 size-1.5 bg-foreground" />

        {/* Selection highlight */}
        {isSelected && (
          <div className="absolute inset-0 border-2 border-dashed border-primary pointer-events-none" />
        )}

        {/* Connection source highlight */}
        {isPendingSource && (
          <div className="absolute inset-0 border-4 border-green-500 pointer-events-none animate-pulse" />
        )}

        {/* Card content */}
        <div className="relative h-full flex flex-col">
          {/* Header with badges and actions */}
          <div className="flex items-start justify-between gap-2 mb-2">
            <div className="flex items-center gap-1.5 flex-wrap">
              {card.isAIGenerated && (
                <Badge variant="outline" className="text-[8px] px-1.5 py-0.5 bg-purple-200 border-purple-400">
                  <Sparkles className="w-2.5 h-2.5 mr-0.5" />
                  AI
                </Badge>
              )}
            </div>

            {/* Action buttons - visible on selection or hover */}
            <div className={`flex gap-1 transition-opacity ${isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setShowEditDialog(true);
                }}
                className="p-1 hover:bg-black/10 rounded"
                title="Edit card"
              >
                <Pencil className="w-3 h-3" />
              </button>
              {process.env.NEXT_PUBLIC_ENABLE_AI === 'true' && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleExpand();
                  }}
                  className="p-1 hover:bg-black/10 rounded"
                  title="Expand with AI"
                  disabled={isExpanding}
                >
                  {isExpanding ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  ) : (
                    <Expand className="w-3 h-3" />
                  )}
                </button>
              )}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  duplicateCard(card.id);
                }}
                className="p-1 hover:bg-black/10 rounded"
                title="Duplicate card"
              >
                <Copy className="w-3 h-3" />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setShowColors(!showColors);
                  setShowTextColors(false);
                }}
                className="p-1 hover:bg-black/10 rounded"
                title="Background color"
              >
                <Palette className="w-3 h-3" />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setShowTextColors(!showTextColors);
                  setShowColors(false);
                }}
                className="p-1 hover:bg-black/10 rounded"
                title="Text color"
              >
                <Type className="w-3 h-3" />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  deleteCard(card.id);
                }}
                className="p-1 hover:bg-black/10 rounded text-red-600"
                title="Delete"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          </div>

          {/* Title */}
          {isEditing ? (
            <input
              autoFocus
              className="retro text-xs font-bold mb-2 leading-relaxed bg-transparent border-b border-foreground outline-none w-full"
              style={{ color: card.textColor }}
              value={card.title}
              onChange={(e) => updateCard(card.id, { title: e.target.value })}
              onBlur={() => setIsEditing(false)}
              onKeyDown={(e) => e.key === 'Enter' && setIsEditing(false)}
              onClick={(e) => e.stopPropagation()}
            />
          ) : (
            <h3
              className="retro text-xs font-bold mb-2 leading-relaxed cursor-text"
              style={{ color: card.textColor }}
              onDoubleClick={(e) => {
                e.stopPropagation();
                setIsEditing(true);
              }}
            >
              {card.title}
            </h3>
          )}

          {/* Description */}
          {card.description && (
            <p
              className="text-xs leading-relaxed flex-1"
              style={{ color: card.textColor, opacity: 0.8 }}
            >
              {card.description}
            </p>
          )}

          {/* Tags */}
          {card.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {card.tags.map((tag) => (
                <span
                  key={tag}
                  className="text-[8px] px-1.5 py-0.5 bg-black/10 rounded"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          {/* Background color picker dropdown */}
          {showColors && (
            <div className="absolute top-6 right-0 p-2 bg-white border-2 border-foreground z-50 grid grid-cols-4 gap-1">
              {CARD_COLORS.map((color) => (
                <button
                  key={color}
                  onClick={(e) => {
                    e.stopPropagation();
                    updateCard(card.id, { color });
                    setShowColors(false);
                  }}
                  className={`w-5 h-5 border border-foreground ${card.color === color ? 'ring-2 ring-primary' : ''}`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          )}

          {/* Text color picker dropdown */}
          {showTextColors && (
            <div className="absolute top-6 right-0 p-2 bg-white border-2 border-foreground z-50 grid grid-cols-4 gap-1">
              {TEXT_COLORS.map((color) => (
                <button
                  key={color}
                  onClick={(e) => {
                    e.stopPropagation();
                    updateCard(card.id, { textColor: color });
                    setShowTextColors(false);
                  }}
                  className={`w-5 h-5 border border-foreground ${card.textColor === color ? 'ring-2 ring-primary' : ''}`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          )}
        </div>

        {/* Resize handle - larger and more visible */}
        <div
          className={`absolute bottom-0 right-0 w-6 h-6 cursor-se-resize transition-opacity ${isSelected ? 'opacity-70' : 'opacity-30 group-hover:opacity-70'}`}
          onMouseDown={handleResizeStart}
        >
          <GripHorizontal className="w-4 h-4 rotate-[-45deg] text-foreground" />
        </div>

        {/* Size indicator during resize */}
        {isResizing && resizeSize && (
          <div className="absolute -bottom-6 right-0 bg-foreground text-background text-[10px] px-1.5 py-0.5 rounded whitespace-nowrap">
            {resizeSize.width} × {resizeSize.height}
          </div>
        )}
      </div>

      {/* Edit dialog */}
      <CardEditDialog
        card={card}
        isOpen={showEditDialog}
        onClose={() => setShowEditDialog(false)}
      />
    </div>
  );
}
