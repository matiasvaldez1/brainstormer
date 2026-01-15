'use client';

import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { TextLabel as TextLabelType, TEXT_COLORS } from '@/types';
import { useBrainstormStore } from '@/lib/store';
import { X, Type } from 'lucide-react';
import { useState } from 'react';

interface TextLabelProps {
  label: TextLabelType;
}

export function TextLabel({ label }: TextLabelProps) {
  const { updateTextLabel, deleteTextLabel } = useBrainstormStore();
  const [isEditing, setIsEditing] = useState(false);
  const [showColors, setShowColors] = useState(false);

  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `text-${label.id}`,
    disabled: isEditing,
  });

  const style = {
    position: 'absolute' as const,
    left: label.x,
    top: label.y,
    transform: CSS.Transform.toString(transform),
    zIndex: isDragging ? 1000 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`
        cursor-grab active:cursor-grabbing group
        ${isDragging ? 'opacity-80' : ''}
      `}
      {...(isEditing ? {} : { ...listeners, ...attributes })}
    >
      <div className="relative flex items-center gap-2">
        {isEditing ? (
          <input
            autoFocus
            className="retro bg-transparent border-b-2 border-foreground outline-none min-w-[100px]"
            style={{
              color: label.color,
              fontSize: `${label.fontSize}px`,
            }}
            value={label.text}
            onChange={(e) => updateTextLabel(label.id, { text: e.target.value })}
            onBlur={() => setIsEditing(false)}
            onKeyDown={(e) => e.key === 'Enter' && setIsEditing(false)}
          />
        ) : (
          <span
            className="retro cursor-text select-none"
            style={{
              color: label.color,
              fontSize: `${label.fontSize}px`,
            }}
            onDoubleClick={() => setIsEditing(true)}
          >
            {label.text}
          </span>
        )}

        {/* Action buttons */}
        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={(e) => {
              e.stopPropagation();
              setShowColors(!showColors);
            }}
            className="p-1 hover:bg-black/10 rounded bg-background/80"
            title="Text color"
          >
            <Type className="w-3 h-3" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              updateTextLabel(label.id, { fontSize: Math.min(label.fontSize + 4, 48) });
            }}
            className="p-1 hover:bg-black/10 rounded bg-background/80 text-xs font-bold"
            title="Increase size"
          >
            A+
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              updateTextLabel(label.id, { fontSize: Math.max(label.fontSize - 4, 10) });
            }}
            className="p-1 hover:bg-black/10 rounded bg-background/80 text-xs font-bold"
            title="Decrease size"
          >
            A-
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              deleteTextLabel(label.id);
            }}
            className="p-1 hover:bg-black/10 rounded bg-background/80 text-red-600"
            title="Delete"
          >
            <X className="w-3 h-3" />
          </button>
        </div>

        {/* Color picker dropdown */}
        {showColors && (
          <div className="absolute top-full left-0 mt-1 p-2 bg-white border-2 border-foreground z-50 grid grid-cols-4 gap-1">
            {TEXT_COLORS.map((color) => (
              <button
                key={color}
                onClick={(e) => {
                  e.stopPropagation();
                  updateTextLabel(label.id, { color });
                  setShowColors(false);
                }}
                className={`w-5 h-5 border border-foreground ${label.color === color ? 'ring-2 ring-primary' : ''}`}
                style={{ backgroundColor: color }}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
