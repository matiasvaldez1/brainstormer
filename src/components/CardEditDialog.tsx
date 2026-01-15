'use client';

import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/8bit/dialog';
import { Button } from '@/components/ui/8bit/button';
import { Input } from '@/components/ui/8bit/input';
import { useBrainstormStore } from '@/lib/store';
import { IdeaCard, CARD_COLORS, TEXT_COLORS } from '@/types';

interface CardEditDialogProps {
  card: IdeaCard | null;
  isOpen: boolean;
  onClose: () => void;
}

export function CardEditDialog({ card, isOpen, onClose }: CardEditDialogProps) {
  const { updateCard } = useBrainstormStore();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState('');
  const [textColor, setTextColor] = useState('');

  useEffect(() => {
    if (card) {
      setTitle(card.title);
      setDescription(card.description);
      setColor(card.color);
      setTextColor(card.textColor);
    }
  }, [card]);

  const handleSave = () => {
    if (card) {
      updateCard(card.id, { title, description, color, textColor });
      onClose();
    }
  };

  if (!card) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="retro">Edit Card</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Title */}
          <div>
            <label className="retro text-xs block mb-1">Title</label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Card title..."
              className="retro text-sm"
            />
          </div>

          {/* Description */}
          <div>
            <label className="retro text-xs block mb-1">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Card description..."
              className="w-full p-2 border-2 border-foreground bg-background retro text-sm min-h-[100px] resize-none"
            />
          </div>

          {/* Background Color */}
          <div>
            <label className="retro text-xs block mb-1">Background Color</label>
            <div className="flex gap-1 flex-wrap">
              {CARD_COLORS.map((c) => (
                <button
                  key={c}
                  onClick={() => setColor(c)}
                  className={`w-6 h-6 border-2 ${color === c ? 'border-primary' : 'border-foreground'}`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>

          {/* Text Color */}
          <div>
            <label className="retro text-xs block mb-1">Text Color</label>
            <div className="flex gap-1 flex-wrap">
              {TEXT_COLORS.map((c) => (
                <button
                  key={c}
                  onClick={() => setTextColor(c)}
                  className={`w-6 h-6 border-2 ${textColor === c ? 'border-primary' : 'border-foreground'}`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-2 pt-4">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={handleSave}>
              Save
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
