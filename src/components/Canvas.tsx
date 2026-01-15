'use client';

import { useRef, useState, useCallback, useEffect } from 'react';
import { DndContext, DragEndEvent, useSensor, useSensors, PointerSensor } from '@dnd-kit/core';
import { useBrainstormStore } from '@/lib/store';
import { IdeaCard } from './IdeaCard';
import { TextLabel } from './TextLabel';
import { ConnectionLines } from './ConnectionLines';
import { Minimap } from './Minimap';
import { CardGroup } from './CardGroup';

export function Canvas() {
  const containerRef = useRef<HTMLDivElement>(null);
  const {
    cards,
    textLabels,
    cardGroups,
    viewport,
    setViewport,
    moveCard,
    moveTextLabel,
    addCard,
    selectCard,
    clearSelection,
    isConnecting,
    isPanMode,
    searchQuery,
    isDarkMode,
    isSelecting,
    selectionBox,
    setIsSelecting,
    setSelectionBox,
    selectCardsInBox,
    selectedCardIds,
    moveSelectedCards,
    snapToGrid,
    gridSize,
  } = useBrainstormStore();

  // Helper to snap position to grid
  const snapPosition = useCallback((x: number, y: number) => {
    if (!snapToGrid) return { x, y };
    return {
      x: Math.round(x / gridSize) * gridSize,
      y: Math.round(y / gridSize) * gridSize,
    };
  }, [snapToGrid, gridSize]);

  // Filter cards by search query
  const filteredCards = searchQuery
    ? cards.filter(
        (card) =>
          card.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          card.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
          card.tags.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase()))
      )
    : cards;

  // Apply dark mode to body
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const [isPanning, setIsPanning] = useState(false);
  const [startPan, setStartPan] = useState({ x: 0, y: 0 });
  const [spacePressed, setSpacePressed] = useState(false);
  const [lastTouchDistance, setLastTouchDistance] = useState<number | null>(null);

  // Track space key for space+drag panning
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && !e.repeat) {
        setSpacePressed(true);
      }
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        setSpacePressed(false);
        setIsPanning(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  // Configure pointer sensor with activation constraint
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    })
  );

  // Handle drag end for cards and text labels
  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, delta } = event;
      const id = active.id as string;
      const deltaX = delta.x / viewport.zoom;
      const deltaY = delta.y / viewport.zoom;

      if (id.startsWith('text-')) {
        const labelId = id.replace('text-', '');
        const label = textLabels.find((l) => l.id === labelId);
        if (label) {
          const newPos = snapPosition(label.x + deltaX, label.y + deltaY);
          moveTextLabel(labelId, newPos.x, newPos.y);
        }
      } else if (id.startsWith('group-')) {
        // Handle group drag - move group and all its cards
        const groupId = id.replace('group-', '');
        const { updateCardGroup, cardGroups } = useBrainstormStore.getState();
        const group = cardGroups.find((g) => g.id === groupId);
        if (group) {
          const newPos = snapPosition(group.x + deltaX, group.y + deltaY);
          const snapDeltaX = newPos.x - group.x;
          const snapDeltaY = newPos.y - group.y;
          // Move the group
          updateCardGroup(groupId, { x: newPos.x, y: newPos.y });
          // Move all cards in the group by same delta
          cards.filter((c) => c.groupId === groupId).forEach((card) => {
            moveCard(card.id, card.x + snapDeltaX, card.y + snapDeltaY);
          });
        }
      } else {
        // Card drag - check if part of multi-selection
        if (selectedCardIds.includes(id) && selectedCardIds.length > 1) {
          // For multi-select, snap the first card and move all by that delta
          const firstCard = cards.find((c) => c.id === selectedCardIds[0]);
          if (firstCard) {
            const newPos = snapPosition(firstCard.x + deltaX, firstCard.y + deltaY);
            const snapDeltaX = newPos.x - firstCard.x;
            const snapDeltaY = newPos.y - firstCard.y;
            moveSelectedCards(snapDeltaX, snapDeltaY);
          }
        } else {
          // Single card move with snap
          const card = cards.find((c) => c.id === id);
          if (card) {
            const newPos = snapPosition(card.x + deltaX, card.y + deltaY);
            moveCard(id, newPos.x, newPos.y);
          }
        }
      }
    },
    [cards, textLabels, moveCard, moveTextLabel, viewport.zoom, selectedCardIds, moveSelectedCards, snapPosition]
  );

  // Lasso selection handlers (defined before handleMouseDown which uses them)
  const handleSelectionStart = useCallback(
    (e: React.MouseEvent) => {
      // Only start selection on left click without modifiers on canvas background
      if (
        e.button === 0 &&
        !e.altKey &&
        !isPanMode &&
        !isConnecting &&
        (e.target === containerRef.current || (e.target as HTMLElement).classList.contains('canvas-bg'))
      ) {
        const rect = containerRef.current?.getBoundingClientRect();
        if (rect) {
          setIsSelecting(true);
          setSelectionBox({
            startX: e.clientX - rect.left,
            startY: e.clientY - rect.top,
            endX: e.clientX - rect.left,
            endY: e.clientY - rect.top,
          });
        }
      }
    },
    [isPanMode, isConnecting, setIsSelecting, setSelectionBox]
  );

  const handleSelectionMove = useCallback(
    (e: React.MouseEvent) => {
      if (isSelecting && selectionBox) {
        const rect = containerRef.current?.getBoundingClientRect();
        if (rect) {
          setSelectionBox({
            ...selectionBox,
            endX: e.clientX - rect.left,
            endY: e.clientY - rect.top,
          });
        }
      }
    },
    [isSelecting, selectionBox, setSelectionBox]
  );

  const handleSelectionEnd = useCallback(() => {
    if (isSelecting && selectionBox) {
      const width = Math.abs(selectionBox.endX - selectionBox.startX);
      const height = Math.abs(selectionBox.endY - selectionBox.startY);
      // Only select if the box is bigger than 10px
      if (width > 10 || height > 10) {
        selectCardsInBox();
      } else {
        setIsSelecting(false);
        setSelectionBox(null);
      }
    }
  }, [isSelecting, selectionBox, selectCardsInBox, setIsSelecting, setSelectionBox]);

  // Handle panning - supports: pan mode, middle-click, alt+left-click, right-click, space+left-click
  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      const shouldPan =
        e.button === 1 || // Middle click
        e.button === 2 || // Right click
        (e.button === 0 && e.altKey) || // Alt + left click
        (e.button === 0 && spacePressed) || // Space + left click
        (e.button === 0 && isPanMode); // Pan mode active

      if (shouldPan) {
        setIsPanning(true);
        setStartPan({ x: e.clientX - viewport.x, y: e.clientY - viewport.y });
        e.preventDefault();
      } else {
        // Start lasso selection
        handleSelectionStart(e);
      }
    },
    [viewport, spacePressed, isPanMode, handleSelectionStart]
  );

  // Prevent context menu on right-click
  const handleContextMenu = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
  }, []);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (isPanning) {
        setViewport({
          x: e.clientX - startPan.x,
          y: e.clientY - startPan.y,
        });
      } else if (isSelecting) {
        handleSelectionMove(e);
      }
    },
    [isPanning, startPan, setViewport, isSelecting, handleSelectionMove]
  );

  const handleMouseUp = useCallback(() => {
    setIsPanning(false);
    if (isSelecting) {
      handleSelectionEnd();
    }
  }, [isSelecting, handleSelectionEnd]);

  // Handle zoom towards cursor
  const handleWheel = useCallback(
    (e: React.WheelEvent) => {
      e.preventDefault();
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return;

      // Mouse position relative to container
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;

      // Point in canvas space before zoom
      const canvasX = (mouseX - viewport.x) / viewport.zoom;
      const canvasY = (mouseY - viewport.y) / viewport.zoom;

      // Calculate new zoom
      const delta = e.deltaY > 0 ? 0.9 : 1.1;
      const newZoom = Math.min(Math.max(viewport.zoom * delta, 0.25), 2);

      // Calculate new viewport position to keep point under cursor
      const newX = mouseX - canvasX * newZoom;
      const newY = mouseY - canvasY * newZoom;

      setViewport({ x: newX, y: newY, zoom: newZoom });
    },
    [viewport, setViewport]
  );

  // Touch handlers for mobile
  const handleTouchStart = useCallback(
    (e: React.TouchEvent) => {
      if (e.touches.length === 1) {
        // Single touch - start panning
        const touch = e.touches[0];
        setIsPanning(true);
        setStartPan({ x: touch.clientX - viewport.x, y: touch.clientY - viewport.y });
      } else if (e.touches.length === 2) {
        // Two fingers - start pinch zoom
        const distance = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        setLastTouchDistance(distance);
      }
    },
    [viewport]
  );

  const handleTouchMove = useCallback(
    (e: React.TouchEvent) => {
      if (e.touches.length === 1 && isPanning) {
        // Single touch - panning
        const touch = e.touches[0];
        setViewport({
          x: touch.clientX - startPan.x,
          y: touch.clientY - startPan.y,
        });
      } else if (e.touches.length === 2 && lastTouchDistance !== null) {
        // Two fingers - pinch zoom
        const distance = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        const scale = distance / lastTouchDistance;
        const newZoom = Math.min(Math.max(viewport.zoom * scale, 0.25), 2);

        // Center point of the two touches
        const centerX = (e.touches[0].clientX + e.touches[1].clientX) / 2;
        const centerY = (e.touches[0].clientY + e.touches[1].clientY) / 2;

        // Zoom towards center
        const canvasX = (centerX - viewport.x) / viewport.zoom;
        const canvasY = (centerY - viewport.y) / viewport.zoom;
        const newX = centerX - canvasX * newZoom;
        const newY = centerY - canvasY * newZoom;

        setViewport({ x: newX, y: newY, zoom: newZoom });
        setLastTouchDistance(distance);
      }
    },
    [isPanning, startPan, lastTouchDistance, viewport, setViewport]
  );

  const handleTouchEnd = useCallback(() => {
    setIsPanning(false);
    setLastTouchDistance(null);
  }, []);

  // Double-click to add card
  const handleDoubleClick = useCallback(
    (e: React.MouseEvent) => {
      if (e.target === containerRef.current || (e.target as HTMLElement).classList.contains('canvas-bg')) {
        const rect = containerRef.current?.getBoundingClientRect();
        if (rect) {
          const x = (e.clientX - rect.left - viewport.x) / viewport.zoom;
          const y = (e.clientY - rect.top - viewport.y) / viewport.zoom;
          addCard({ x, y, title: 'New Idea' });
        }
      }
    },
    [viewport, addCard]
  );

  // Click on canvas to deselect
  const handleCanvasClick = useCallback(
    (e: React.MouseEvent) => {
      if (e.target === containerRef.current || (e.target as HTMLElement).classList.contains('canvas-bg')) {
        if (!isSelecting) {
          clearSelection();
        }
      }
    },
    [clearSelection, isSelecting]
  );

  return (
    <div
      ref={containerRef}
      className={`w-full h-full overflow-hidden bg-muted relative ${isConnecting ? 'cursor-crosshair' : ''} touch-none`}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onWheel={handleWheel}
      onDoubleClick={handleDoubleClick}
      onClick={handleCanvasClick}
      onContextMenu={handleContextMenu}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      style={{ cursor: isPanning ? 'grabbing' : (spacePressed || isPanMode) ? 'grab' : isConnecting ? 'crosshair' : 'default' }}
    >
      {/* Grid pattern background */}
      <div
        className="canvas-bg absolute inset-0"
        style={{
          backgroundImage: `
            linear-gradient(to right, rgba(0,0,0,0.05) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(0,0,0,0.05) 1px, transparent 1px)
          `,
          backgroundSize: `${20 * viewport.zoom}px ${20 * viewport.zoom}px`,
          backgroundPosition: `${viewport.x}px ${viewport.y}px`,
        }}
      />

      {/* Connection lines SVG layer */}
      <ConnectionLines />

      {/* Cards and text labels container */}
      <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
        <div
          className="absolute"
          style={{
            transform: `translate(${viewport.x}px, ${viewport.y}px) scale(${viewport.zoom})`,
            transformOrigin: '0 0',
          }}
        >
          {/* Card groups - render behind cards */}
          {cardGroups.map((group) => (
            <CardGroup key={group.id} group={group} />
          ))}

          {/* Text labels */}
          {textLabels.map((label) => (
            <TextLabel key={label.id} label={label} />
          ))}

          {/* Cards */}
          {filteredCards.map((card) => (
            <IdeaCard key={card.id} card={card} />
          ))}
        </div>
      </DndContext>

      {/* Minimap */}
      <Minimap />

      {/* Zoom indicator */}
      <div className="absolute bottom-4 right-4 retro text-[10px] bg-background/80 px-2 py-1 border-2 border-foreground">
        {Math.round(viewport.zoom * 100)}%
      </div>

      {/* Connection mode indicator with step-by-step feedback */}
      {isConnecting && (
        <div className="absolute top-20 left-1/2 -translate-x-1/2 retro text-xs bg-primary text-primary-foreground px-3 py-1.5 border-2 border-foreground flex items-center gap-2">
          {useBrainstormStore.getState().pendingConnectionSource ? (
            <>
              <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
              Now click target card (Esc to cancel)
            </>
          ) : (
            <>
              <span className="w-2 h-2 bg-white rounded-full" />
              Click first card to start connection
            </>
          )}
        </div>
      )}

      {/* Help text */}
      {cards.length === 0 && textLabels.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="text-center retro">
            <p className="text-sm text-muted-foreground mb-2">Double-click to add an idea</p>
            <p className="text-[10px] text-muted-foreground">Alt + drag or middle-click to pan</p>
          </div>
        </div>
      )}

      {/* Selection box */}
      {isSelecting && selectionBox && (
        <div
          className="absolute border-2 border-primary bg-primary/10 pointer-events-none"
          style={{
            left: Math.min(selectionBox.startX, selectionBox.endX),
            top: Math.min(selectionBox.startY, selectionBox.endY),
            width: Math.abs(selectionBox.endX - selectionBox.startX),
            height: Math.abs(selectionBox.endY - selectionBox.startY),
          }}
        />
      )}

      {/* Multi-select indicator */}
      {selectedCardIds.length > 1 && (
        <div className="absolute bottom-4 left-4 retro text-[10px] bg-primary text-primary-foreground px-2 py-1 border-2 border-foreground">
          {selectedCardIds.length} cards selected
        </div>
      )}
    </div>
  );
}
