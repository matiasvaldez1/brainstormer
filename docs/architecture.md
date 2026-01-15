# architecture

## overview

brainstormer is built with next.js 14+ app router, using a client-side canvas for the main interaction. all state is managed with zustand and persisted to localstorage.

```
┌─────────────────────────────────────────────────────────┐
│                      next.js app                         │
├─────────────────────────────────────────────────────────┤
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐     │
│  │   toolbar   │  │   canvas    │  │  dialogs    │     │
│  └─────────────┘  └─────────────┘  └─────────────┘     │
│         │               │               │               │
│         └───────────────┼───────────────┘               │
│                         │                               │
│              ┌──────────▼──────────┐                   │
│              │    zustand store    │                   │
│              │  (cards, viewport,  │                   │
│              │   connections, ui)  │                   │
│              └──────────┬──────────┘                   │
│                         │                               │
│              ┌──────────▼──────────┐                   │
│              │    localstorage     │                   │
│              │    (persist)        │                   │
│              └─────────────────────┘                   │
├─────────────────────────────────────────────────────────┤
│                    api routes                           │
│              ┌─────────────────────┐                   │
│              │  /api/ai/generate   │◄── anthropic api  │
│              └─────────────────────┘                   │
└─────────────────────────────────────────────────────────┘
```

## data flow

1. user interacts with canvas (drag, click, zoom)
2. event handlers call zustand store actions
3. store updates state immutably
4. react re-renders affected components
5. zundo middleware tracks history for undo/redo
6. persist middleware saves to localstorage

## key design decisions

### client-side only canvas
- no server rendering for canvas - uses 'use client'
- all card positions, connections stored client-side
- enables offline usage after initial load

### zustand over redux
- simpler api, less boilerplate
- built-in persist and temporal (undo) middleware
- direct state access without selectors (though we use them for perf)

### @dnd-kit for drag and drop
- accessible by default
- supports touch devices
- collision detection for future multi-select

### svg for connections
- scalable at any zoom level
- easy curve calculations with bezier
- clickable for deletion

## file structure

```
src/
├── app/                    # next.js app router
│   ├── page.tsx           # main entry, renders canvas
│   ├── layout.tsx         # root layout
│   └── api/ai/            # api routes
├── components/            # react components
│   ├── Canvas.tsx         # main infinite canvas
│   ├── IdeaCard.tsx       # individual card
│   ├── Toolbar.tsx        # top toolbar
│   └── ui/8bit/           # pixel art ui components
├── lib/
│   ├── store.ts           # zustand store
│   └── templates.ts       # board templates
├── hooks/
│   └── useKeyboardShortcuts.ts
└── types/
    └── index.ts           # typescript interfaces
```

## performance considerations

- cards render with position transforms, not re-layout
- viewport changes only update transform, not children
- localstorage writes debounced via zustand persist
- future: virtualization for 100+ cards
