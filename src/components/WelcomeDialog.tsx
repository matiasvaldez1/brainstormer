'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/8bit/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/8bit/dialog';
import { HelpCircle, Sparkles, MousePointer2, Move, ZoomIn, Palette, Keyboard, Download } from 'lucide-react';

const STORAGE_KEY = 'brainstormer-welcome-shown';

export function WelcomeDialog() {
  const [isOpen, setIsOpen] = useState(false);
  const [isFirstVisit, setIsFirstVisit] = useState(false);

  useEffect(() => {
    const hasSeenWelcome = localStorage.getItem(STORAGE_KEY);
    if (!hasSeenWelcome) {
      setIsFirstVisit(true);
      setIsOpen(true);
      localStorage.setItem(STORAGE_KEY, 'true');
    }
  }, []);

  const features = [
    {
      icon: <MousePointer2 className="w-5 h-5" />,
      title: 'Double-click',
      description: 'Create new idea cards anywhere on the canvas',
    },
    {
      icon: <Move className="w-5 h-5" />,
      title: 'Drag & Drop',
      description: 'Move cards around freely. Alt+drag to pan the canvas',
    },
    {
      icon: <Sparkles className="w-5 h-5" />,
      title: 'AI Generate',
      description: 'Enter a topic and let AI create idea cards for you',
    },
    {
      icon: <Keyboard className="w-5 h-5" />,
      title: 'Shortcuts',
      description: 'N=card, T=text, C=connect, Del=delete, R=reset view',
    },
    {
      icon: <Download className="w-5 h-5" />,
      title: 'Export',
      description: 'Save as image or JSON. Import boards from JSON files',
    },
  ];

  return (
    <>
      {/* Help button */}
      <Button
        onClick={() => setIsOpen(true)}
        size="icon"
        variant="outline"
        className="fixed bottom-4 left-4 z-50"
        title="Help"
      >
        <HelpCircle className="w-4 h-4" />
      </Button>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="retro text-center text-lg">
              {isFirstVisit ? 'Welcome to Brainstormer!' : 'How to Use'}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {isFirstVisit && (
              <p className="text-sm text-center text-muted-foreground mb-6">
                An AI-powered brainstorming app with a pixel-art twist
              </p>
            )}

            <div className="space-y-3">
              {features.map((feature, index) => (
                <div key={index} className="flex items-start gap-3">
                  <div className="p-2 bg-muted rounded-sm shrink-0">
                    {feature.icon}
                  </div>
                  <div>
                    <h4 className="retro text-xs font-bold">{feature.title}</h4>
                    <p className="text-xs text-muted-foreground">{feature.description}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-4 text-center">
              <Button onClick={() => setIsOpen(false)}>
                {isFirstVisit ? "Let's Go!" : 'Got it!'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
