'use client';

import { useState, useRef } from 'react';
import { toPng, toJpeg } from 'html-to-image';
import { Button } from '@/components/ui/8bit/button';
import { Download, FileJson, Image } from 'lucide-react';
import { useBrainstormStore } from '@/lib/store';

export function ExportButton() {
  const [showMenu, setShowMenu] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const { cards, connections, textLabels } = useBrainstormStore();

  const exportAsImage = async (format: 'png' | 'jpg') => {
    setIsExporting(true);
    setShowMenu(false);

    try {
      // Find the canvas element
      const canvas = document.querySelector('.canvas-bg')?.parentElement;
      if (!canvas) throw new Error('Canvas not found');

      // Get bounds of all elements
      const allX = [...cards.map(c => c.x), ...textLabels.map(t => t.x)];
      const allY = [...cards.map(c => c.y), ...textLabels.map(t => t.y)];
      const allRight = [...cards.map(c => c.x + (c.width || 256)), ...textLabels.map(t => t.x + 200)];
      const allBottom = [...cards.map(c => c.y + (c.height || 120)), ...textLabels.map(t => t.y + 50)];

      if (allX.length === 0) {
        alert('Nothing to export!');
        return;
      }

      const minX = Math.min(...allX) - 50;
      const minY = Math.min(...allY) - 50;
      const maxX = Math.max(...allRight) + 50;
      const maxY = Math.max(...allBottom) + 50;

      // Create a temporary container with all content
      const tempContainer = document.createElement('div');
      tempContainer.style.position = 'absolute';
      tempContainer.style.left = '-9999px';
      tempContainer.style.width = `${maxX - minX}px`;
      tempContainer.style.height = `${maxY - minY}px`;
      tempContainer.style.backgroundColor = '#f4f4f5';
      tempContainer.style.overflow = 'hidden';

      // Clone the content
      const contentDiv = canvas.querySelector('div:last-of-type');
      if (contentDiv) {
        const clone = contentDiv.cloneNode(true) as HTMLElement;
        clone.style.transform = `translate(${-minX}px, ${-minY}px)`;
        clone.style.transformOrigin = '0 0';
        tempContainer.appendChild(clone);
      }

      document.body.appendChild(tempContainer);

      const exportFn = format === 'png' ? toPng : toJpeg;
      const dataUrl = await exportFn(tempContainer, {
        quality: 0.95,
        backgroundColor: '#f4f4f5',
      });

      document.body.removeChild(tempContainer);

      // Download
      const link = document.createElement('a');
      link.download = `brainstorm-${Date.now()}.${format}`;
      link.href = dataUrl;
      link.click();
    } catch (error) {
      console.error('Export failed:', error);
      alert('Export failed. Try again.');
    } finally {
      setIsExporting(false);
    }
  };

  const exportAsJSON = () => {
    setShowMenu(false);
    const data = {
      version: 1,
      exportedAt: new Date().toISOString(),
      cards,
      connections,
      textLabels,
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.download = `brainstorm-${Date.now()}.json`;
    link.href = url;
    link.click();
    URL.revokeObjectURL(url);
  };

  const importFromJSON = () => {
    setShowMenu(false);
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;

      try {
        const text = await file.text();
        const data = JSON.parse(text);

        if (data.version && data.cards) {
          const store = useBrainstormStore.getState();
          // Clear and import
          store.clearAll();
          data.cards.forEach((card: any) => store.addCard(card));
          data.textLabels?.forEach((label: any) => store.addTextLabel(label));
          data.connections?.forEach((conn: any) => {
            store.addConnection(conn.sourceId, conn.targetId, conn.color);
          });
          alert('Import successful!');
        } else {
          throw new Error('Invalid file format');
        }
      } catch (error) {
        alert('Failed to import file. Make sure it\'s a valid Brainstormer export.');
      }
    };
    input.click();
  };

  return (
    <div className="relative">
      <Button
        onClick={() => setShowMenu(!showMenu)}
        size="icon"
        variant="outline"
        title="Export"
        disabled={isExporting}
      >
        <Download className="w-4 h-4" />
      </Button>

      {showMenu && (
        <div className="absolute top-full right-0 mt-2 bg-background border-2 border-foreground p-2 z-50 min-w-[160px]">
          <button
            onClick={() => exportAsImage('png')}
            className="flex items-center gap-2 w-full px-3 py-2 text-sm hover:bg-muted retro"
          >
            <Image className="w-4 h-4" />
            Export PNG
          </button>
          <button
            onClick={() => exportAsImage('jpg')}
            className="flex items-center gap-2 w-full px-3 py-2 text-sm hover:bg-muted retro"
          >
            <Image className="w-4 h-4" />
            Export JPG
          </button>
          <hr className="my-2 border-foreground/20" />
          <button
            onClick={exportAsJSON}
            className="flex items-center gap-2 w-full px-3 py-2 text-sm hover:bg-muted retro"
          >
            <FileJson className="w-4 h-4" />
            Export JSON
          </button>
          <button
            onClick={importFromJSON}
            className="flex items-center gap-2 w-full px-3 py-2 text-sm hover:bg-muted retro"
          >
            <FileJson className="w-4 h-4" />
            Import JSON
          </button>
        </div>
      )}
    </div>
  );
}
