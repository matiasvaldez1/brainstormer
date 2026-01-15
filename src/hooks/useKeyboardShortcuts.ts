'use client';

import { useEffect, useCallback } from 'react';
import { useBrainstormStore, useTemporalStore } from '@/lib/store';

export function useKeyboardShortcuts() {
  const {
    addCard,
    addTextLabel,
    deleteSelectedCards,
    duplicateSelectedCards,
    selectedCardIds,
    selectAll,
    clearSelection,
    moveSelectedCards,
    groupSelectedCards,
    setIsConnecting,
    isConnecting,
    isPanMode,
    setIsPanMode,
    viewport,
    resetViewport,
    zoomToFit,
    cards,
    textLabels,
  } = useBrainstormStore();
  const { undo, redo } = useTemporalStore((state) => state);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      // Don't trigger shortcuts when typing in inputs
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        (e.target as HTMLElement).isContentEditable
      ) {
        return;
      }

      const key = e.key.toLowerCase();

      // N - New card
      if (key === 'n' && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        const centerX = (-viewport.x + window.innerWidth / 2) / viewport.zoom;
        const centerY = (-viewport.y + window.innerHeight / 2) / viewport.zoom;
        addCard({ x: centerX - 128, y: centerY - 60 });
      }

      // T - New text label
      if (key === 't' && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        const centerX = (-viewport.x + window.innerWidth / 2) / viewport.zoom;
        const centerY = (-viewport.y + window.innerHeight / 2) / viewport.zoom;
        addTextLabel({ x: centerX, y: centerY });
      }

      // C - Toggle connection mode
      if (key === 'c' && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        setIsConnecting(!isConnecting);
        setIsPanMode(false);
      }

      // H - Pan/Hand mode
      if (key === 'h' && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        setIsPanMode(true);
        setIsConnecting(false);
      }

      // V - Select mode (exit pan mode)
      if (key === 'v' && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        setIsPanMode(false);
        setIsConnecting(false);
      }

      // Delete or Backspace - Delete selected
      if ((key === 'delete' || key === 'backspace') && selectedCardIds.length > 0) {
        e.preventDefault();
        deleteSelectedCards();
      }

      // Ctrl/Cmd + A - Select all
      if (key === 'a' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        selectAll();
      }

      // Ctrl/Cmd + D - Duplicate selected
      if (key === 'd' && (e.ctrlKey || e.metaKey) && selectedCardIds.length > 0) {
        e.preventDefault();
        duplicateSelectedCards();
      }

      // Ctrl/Cmd + G - Group selected
      if (key === 'g' && (e.ctrlKey || e.metaKey) && !e.shiftKey && selectedCardIds.length >= 2) {
        e.preventDefault();
        groupSelectedCards();
      }

      // Arrow keys - Move selected cards
      if (selectedCardIds.length > 0 && !e.ctrlKey && !e.metaKey) {
        const step = e.shiftKey ? 50 : 10;
        if (key === 'arrowup') {
          e.preventDefault();
          moveSelectedCards(0, -step);
        } else if (key === 'arrowdown') {
          e.preventDefault();
          moveSelectedCards(0, step);
        } else if (key === 'arrowleft') {
          e.preventDefault();
          moveSelectedCards(-step, 0);
        } else if (key === 'arrowright') {
          e.preventDefault();
          moveSelectedCards(step, 0);
        }
      }

      // F - Zoom to fit
      if (key === 'f' && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        zoomToFit();
      }

      // Escape - Cancel connection mode or deselect
      if (key === 'escape') {
        e.preventDefault();
        if (isConnecting) {
          setIsConnecting(false);
        } else {
          clearSelection();
          useBrainstormStore.getState().setPendingConnectionSource(null);
        }
      }

      // R - Reset viewport
      if (key === 'r' && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        resetViewport();
      }

      // Ctrl/Cmd + 0 - Reset zoom
      if (key === '0' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        resetViewport();
      }

      // Ctrl/Cmd + Z - Undo
      if (key === 'z' && (e.ctrlKey || e.metaKey) && !e.shiftKey) {
        e.preventDefault();
        undo();
      }

      // Ctrl/Cmd + Y or Ctrl/Cmd + Shift + Z - Redo
      if ((key === 'y' && (e.ctrlKey || e.metaKey)) || (key === 'z' && (e.ctrlKey || e.metaKey) && e.shiftKey)) {
        e.preventDefault();
        redo();
      }
    },
    [
      addCard,
      addTextLabel,
      deleteSelectedCards,
      duplicateSelectedCards,
      selectedCardIds,
      selectAll,
      clearSelection,
      moveSelectedCards,
      groupSelectedCards,
      setIsConnecting,
      isConnecting,
      isPanMode,
      setIsPanMode,
      viewport,
      resetViewport,
      zoomToFit,
      cards,
      undo,
      redo,
    ]
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);
}
