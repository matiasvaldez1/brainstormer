# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview
Brainstormer - An AI-powered brainstorming app with a freeform infinite canvas, movable idea cards, and pixel-art UI.

## Tech Stack
- **Framework**: Next.js 14+ (App Router)
- **Styling**: Tailwind CSS + 8bitcn/ui (pixel art components built on shadcn/ui)
- **Canvas/Drag-Drop**: @dnd-kit/core for card dragging
- **Storage**: localStorage (Zustand persist) - no database
- **AI**: Anthropic Claude API (via API routes)
- **State Management**: Zustand
- **Export**: html-to-image for PNG/JPG export

## Commands
```bash
npm run dev      # Start development server
npm run build    # Production build
npm run lint     # Run ESLint
```

## Architecture

### Project Structure
```
src/
├── app/
│   ├── layout.tsx
│   ├── page.tsx                    # Main canvas view
│   ├── globals.css
│   └── api/ai/generate/route.ts    # AI idea generation endpoint
├── components/
│   ├── Canvas.tsx                  # Infinite canvas with pan/zoom
│   ├── IdeaCard.tsx                # Draggable idea cards
│   ├── TextLabel.tsx               # Standalone text labels
│   ├── ConnectionLines.tsx         # SVG connection lines between cards
│   ├── Toolbar.tsx                 # Top toolbar with actions
│   ├── ExportButton.tsx            # Export/import functionality
│   ├── WelcomeDialog.tsx           # Welcome popup and help
│   └── ui/8bit/                    # 8bitcn pixel art components
├── lib/
│   ├── store.ts                    # Zustand store with all state
│   └── utils.ts                    # shadcn utilities
├── hooks/
│   └── useKeyboardShortcuts.ts     # Keyboard shortcut handler
└── types/
    └── index.ts                    # TypeScript types
```

### Core Data Types
```typescript
interface IdeaCard {
  id: string;
  title: string;
  description: string;
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
  textColor: string;
  tags: string[];
  isAIGenerated: boolean;
  parentId?: string;
  createdAt: number;
}

interface TextLabel {
  id: string;
  text: string;
  x: number;
  y: number;
  fontSize: number;
  color: string;
  createdAt: number;
}

interface Connection {
  id: string;
  sourceId: string;
  targetId: string;
  color: string;
}
```

## Features

### Canvas
- Infinite pannable canvas (Alt+drag or middle-click)
- Zoom towards cursor (scroll wheel)
- Double-click to add cards

### Idea Cards
- Drag to reposition, resize from corner
- Background and text color pickers
- Double-click title to edit
- AI-generated badge indicator

### Text Labels
- Standalone text anywhere on canvas
- Adjustable font size (A+/A- buttons)
- Color customization

### Connections
- Click connection tool, then two cards to link them
- Curved dashed lines with endpoint dots
- Click line to delete

### AI Integration
- Generate 6 ideas from any topic
- Cards spread in circle around center
- Requires ANTHROPIC_API_KEY in .env

### Export/Import
- Export as PNG or JPG image
- Export/Import as JSON for backup/sharing

### Keyboard Shortcuts
- `N` - New card
- `T` - New text label
- `C` - Toggle connection mode
- `Delete` - Delete selected
- `Escape` - Cancel/deselect
- `R` - Reset viewport

## Environment Variables
```
ANTHROPIC_API_KEY=sk-ant-...           # Required for AI features
NEXT_PUBLIC_ENABLE_AI=true             # Set to 'true' to show AI buttons, 'false' to hide them
```

## Git Commit Style
- all lowercase
- single line max
- no co-authored-by or mentions of ai tools

## Documentation
see `docs/` folder for detailed documentation:
- [architecture.md](docs/architecture.md) - system design and data flow
- [components.md](docs/components.md) - component reference
- [store.md](docs/store.md) - zustand state management
- [keyboard-shortcuts.md](docs/keyboard-shortcuts.md) - all shortcuts
