'use client';

import { Canvas } from '@/components/Canvas';
import { Toolbar } from '@/components/Toolbar';
import { WelcomeDialog } from '@/components/WelcomeDialog';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';

export default function Home() {
  useKeyboardShortcuts();

  return (
    <main className="h-screen w-screen relative">
      <Toolbar />
      <Canvas />
      <WelcomeDialog />
    </main>
  );
}
