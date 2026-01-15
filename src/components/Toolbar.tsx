'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/8bit/button';
import { Input } from '@/components/ui/8bit/input';
import { useBrainstormStore, useTemporalStore } from '@/lib/store';
import { Plus, Trash2, ZoomIn, ZoomOut, RotateCcw, Sparkles, Type, Spline, Hand, MousePointer2, Undo2, Redo2, Search, Moon, Sun, Maximize, Group, Copy, Grid3X3 } from 'lucide-react';
import { ExportButton } from './ExportButton';
import { TemplatesDialog } from './TemplatesDialog';
import { Toaster, toast } from 'sonner';

export function Toolbar() {
  const {
    addCard, addTextLabel, clearAll, viewport, setViewport, resetViewport, zoomToFit,
    cards, isConnecting, setIsConnecting, isPanMode, setIsPanMode,
    searchQuery, setSearchQuery, isDarkMode, toggleDarkMode,
    selectedCardIds, deleteSelectedCards, duplicateSelectedCards, groupSelectedCards,
    snapToGrid, toggleSnapToGrid
  } = useBrainstormStore();
  const { undo, redo, pastStates, futureStates } = useTemporalStore((state) => state);
  const [isGenerating, setIsGenerating] = useState(false);
  const [topic, setTopic] = useState('');
  const [showAIPanel, setShowAIPanel] = useState(false);
  const [showSearch, setShowSearch] = useState(false);

  const handleZoomIn = () => {
    setViewport({ zoom: Math.min(viewport.zoom * 1.2, 2) });
  };

  const handleZoomOut = () => {
    setViewport({ zoom: Math.max(viewport.zoom * 0.8, 0.25) });
  };

  const handleAddCard = () => {
    addCard({
      x: (-viewport.x + 400) / viewport.zoom,
      y: (-viewport.y + 300) / viewport.zoom,
    });
  };

  const handleAddText = () => {
    addTextLabel({
      x: (-viewport.x + 400) / viewport.zoom,
      y: (-viewport.y + 300) / viewport.zoom,
    });
  };

  const handleGenerateIdeas = async () => {
    if (!topic.trim()) return;

    setIsGenerating(true);
    try {
      const response = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic }),
      });

      if (!response.ok) throw new Error('Failed to generate ideas');

      const data = await response.json();
      // Ideas will be added by the API response handler in the store
      if (data.ideas && Array.isArray(data.ideas)) {
        const { addMultipleCards } = useBrainstormStore.getState();
        const centerX = (-viewport.x + window.innerWidth / 2) / viewport.zoom;
        const centerY = (-viewport.y + window.innerHeight / 2) / viewport.zoom;
        const radius = 300;
        const angleStep = (2 * Math.PI) / data.ideas.length;

        addMultipleCards(
          data.ideas.map((idea: { title: string; description: string }, index: number) => ({
            title: idea.title,
            description: idea.description,
            isAIGenerated: true,
            x: centerX + Math.cos(angleStep * index - Math.PI / 2) * radius - 128,
            y: centerY + Math.sin(angleStep * index - Math.PI / 2) * radius - 60,
          }))
        );
        toast.success(`Generated ${data.ideas.length} ideas!`);
      }
      setTopic('');
      setShowAIPanel(false);
    } catch (error) {
      console.error('Error generating ideas:', error);
      toast.error('Failed to generate ideas. Check your API key.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="absolute top-4 left-4 right-4 flex items-center justify-between z-50">
      {/* Left side - Logo and title */}
      <div className="flex items-center gap-4">
        <h1 className="retro text-lg font-bold">Brainstormer</h1>
      </div>

      {/* Center - AI Generation Panel */}
      {process.env.NEXT_PUBLIC_ENABLE_AI === 'true' && (
        <div className="flex items-center gap-2">
          {showAIPanel ? (
            <div className="flex items-center gap-2 bg-background p-2 border-2 border-foreground">
              <Input
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Enter a topic..."
                className="w-64 retro text-xs"
                onKeyDown={(e) => e.key === 'Enter' && handleGenerateIdeas()}
              />
              <Button
                onClick={handleGenerateIdeas}
                disabled={isGenerating || !topic.trim()}
                size="sm"
              >
                {isGenerating ? 'Generating...' : 'Generate'}
              </Button>
              <Button
                onClick={() => setShowAIPanel(false)}
                variant="ghost"
                size="sm"
              >
                Cancel
              </Button>
            </div>
          ) : (
            <Button onClick={() => setShowAIPanel(true)} size="sm">
              <Sparkles className="w-4 h-4 mr-1" />
              AI Generate
            </Button>
          )}
        </div>
      )}

      {/* Right side - Tools */}
      <div className="flex items-center gap-2">
        {/* Undo/Redo */}
        <div className="flex items-center border-2 border-foreground bg-background">
          <Button
            onClick={undo}
            variant="ghost"
            size="icon"
            title="Undo (Ctrl+Z)"
            disabled={pastStates.length === 0}
          >
            <Undo2 className="w-4 h-4" />
          </Button>
          <Button
            onClick={redo}
            variant="ghost"
            size="icon"
            title="Redo (Ctrl+Y)"
            disabled={futureStates.length === 0}
          >
            <Redo2 className="w-4 h-4" />
          </Button>
        </div>

        {/* Mode selector */}
        <div className="flex items-center border-2 border-foreground bg-background">
          <Button
            onClick={() => setIsPanMode(false)}
            variant="ghost"
            size="icon"
            title="Select mode (V)"
            className={!isPanMode && !isConnecting ? 'bg-muted' : ''}
          >
            <MousePointer2 className="w-4 h-4" />
          </Button>
          <Button
            onClick={() => { setIsPanMode(true); setIsConnecting(false); }}
            variant="ghost"
            size="icon"
            title="Pan mode (H) - Drag to move canvas"
            className={isPanMode ? 'bg-muted' : ''}
          >
            <Hand className="w-4 h-4" />
          </Button>
          <Button
            onClick={() => { setIsConnecting(!isConnecting); setIsPanMode(false); }}
            variant="ghost"
            size="icon"
            title="Connect mode (C)"
            className={isConnecting ? 'bg-muted' : ''}
          >
            <Spline className="w-4 h-4" />
          </Button>
        </div>

        <Button onClick={handleAddCard} size="icon" title="Add card (N)">
          <Plus className="w-4 h-4" />
        </Button>

        <Button onClick={handleAddText} size="icon" title="Add text (T)">
          <Type className="w-4 h-4" />
        </Button>

        <TemplatesDialog />

        <div className="flex items-center border-2 border-foreground bg-background">
          <Button onClick={handleZoomOut} variant="ghost" size="icon" title="Zoom out">
            <ZoomOut className="w-4 h-4" />
          </Button>
          <Button onClick={handleZoomIn} variant="ghost" size="icon" title="Zoom in">
            <ZoomIn className="w-4 h-4" />
          </Button>
          <Button onClick={resetViewport} variant="ghost" size="icon" title="Reset view (R)">
            <RotateCcw className="w-4 h-4" />
          </Button>
          <Button onClick={zoomToFit} variant="ghost" size="icon" title="Zoom to fit (F)">
            <Maximize className="w-4 h-4" />
          </Button>
          <Button
            onClick={toggleSnapToGrid}
            variant="ghost"
            size="icon"
            title="Snap to grid"
            className={snapToGrid ? 'bg-muted' : ''}
          >
            <Grid3X3 className="w-4 h-4" />
          </Button>
        </div>

        {/* Selection actions */}
        {selectedCardIds.length > 0 && (
          <div className="flex items-center border-2 border-foreground bg-background">
            <Button
              onClick={() => {
                duplicateSelectedCards();
                toast.success(`Duplicated ${selectedCardIds.length} card(s)`);
              }}
              variant="ghost"
              size="icon"
              title="Duplicate selected (Ctrl+D)"
            >
              <Copy className="w-4 h-4" />
            </Button>
            {selectedCardIds.length >= 2 && (
              <Button
                onClick={() => {
                  groupSelectedCards();
                  toast.success('Cards grouped!');
                }}
                variant="ghost"
                size="icon"
                title="Group selected (Ctrl+G)"
              >
                <Group className="w-4 h-4" />
              </Button>
            )}
            <Button
              onClick={() => {
                const count = selectedCardIds.length;
                deleteSelectedCards();
                toast.success(`Deleted ${count} card(s)`);
              }}
              variant="ghost"
              size="icon"
              title="Delete selected"
              className="text-red-600"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        )}

        {/* Search */}
        {showSearch ? (
          <div className="flex items-center gap-1 bg-background p-1 border-2 border-foreground">
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search cards..."
              className="w-32 h-7 retro text-xs"
              autoFocus
            />
            <Button
              onClick={() => { setShowSearch(false); setSearchQuery(''); }}
              variant="ghost"
              size="icon"
              className="h-7 w-7"
            >
              <span className="text-xs">X</span>
            </Button>
          </div>
        ) : (
          <Button onClick={() => setShowSearch(true)} size="icon" title="Search cards">
            <Search className="w-4 h-4" />
          </Button>
        )}

        {/* Dark mode toggle */}
        <Button onClick={toggleDarkMode} size="icon" title="Toggle dark mode">
          {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </Button>

        <ExportButton />

        {cards.length > 0 && selectedCardIds.length === 0 && (
          <Button
            onClick={() => {
              if (confirm('Are you sure you want to clear all cards?')) {
                clearAll();
                toast.success('Canvas cleared');
              }
            }}
            variant="destructive"
            size="icon"
            title="Clear all"
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        )}
      </div>

      <Toaster position="bottom-center" richColors />
    </div>
  );
}
