'use client';

import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/8bit/dialog';
import { Button } from '@/components/ui/8bit/button';
import { useBrainstormStore } from '@/lib/store';
import { TEMPLATES } from '@/lib/templates';
import { LayoutTemplate } from 'lucide-react';

export function TemplatesDialog() {
  const [isOpen, setIsOpen] = useState(false);
  const { loadTemplate, viewport } = useBrainstormStore();

  const handleLoadTemplate = (templateId: string) => {
    const template = TEMPLATES.find((t) => t.id === templateId);
    if (!template) return;

    // Offset template position based on current viewport
    const offsetX = (-viewport.x + 100) / viewport.zoom;
    const offsetY = (-viewport.y + 100) / viewport.zoom;

    const adjustedTemplate = {
      ...template,
      cards: template.cards.map((card) => ({
        ...card,
        x: card.x + offsetX,
        y: card.y + offsetY,
      })),
      textLabels: template.textLabels?.map((label) => ({
        ...label,
        x: label.x + offsetX,
        y: label.y + offsetY,
      })),
    };

    loadTemplate(adjustedTemplate);
    setIsOpen(false);
  };

  return (
    <>
      <Button onClick={() => setIsOpen(true)} size="sm" variant="outline">
        <LayoutTemplate className="w-4 h-4 mr-1" />
        Templates
      </Button>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="retro">Choose a Template</DialogTitle>
          </DialogHeader>

          <div className="grid grid-cols-2 gap-3 py-4">
            {TEMPLATES.map((template) => (
              <button
                key={template.id}
                onClick={() => handleLoadTemplate(template.id)}
                className="p-4 border-2 border-foreground hover:bg-muted text-left transition-colors"
              >
                <h3 className="retro text-sm font-bold mb-1">{template.name}</h3>
                <p className="text-xs text-muted-foreground">{template.description}</p>
                <p className="text-[10px] text-muted-foreground mt-2">
                  {template.cards.length} cards
                </p>
              </button>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
