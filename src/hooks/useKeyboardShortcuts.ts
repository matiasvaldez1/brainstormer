'use client';

import { useEffect, useCallback } from 'react';
import { useBrainstormStore, useTemporalStore } from '@/lib/store';

export function useKeyboardShortcuts() {
  const {
    addCard,
    addTextLabel,
    deleteCard,
    deleteTextLabel,
    selectedCardId,
    setIsConnecting,
    isConnecting,
    isPanMode,
    setIsPanMode,
    viewport,
    resetViewport,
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
      if ((key === 'delete' || key === 'backspace') && selectedCardId) {
        e.preventDefault();
        // Check if it's a card
        const card = cards.find((c) => c.id === selectedCardId);
        if (card) {
          deleteCard(selectedCardId);
        }
      }

      // Escape - Cancel connection mode or deselect
      if (key === 'escape') {
        e.preventDefault();
        if (isConnecting) {
          setIsConnecting(false);
        } else {
          useBrainstormStore.getState().selectCard(null);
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
      deleteCard,
      selectedCardId,
      setIsConnecting,
      isConnecting,
      isPanMode,
      setIsPanMode,
      viewport,
      resetViewport,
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
