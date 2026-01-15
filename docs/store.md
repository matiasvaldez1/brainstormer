# zustand store

## overview

single store managing all application state. uses middleware:
- `persist` - saves to localstorage
- `temporal` (zundo) - undo/redo history

## state shape

```typescript
interface BrainstormState {
  // data
  cards: IdeaCard[];
  connections: Connection[];
  textLabels: TextLabel[];

  // viewport
  viewport: { x: number; y: number; zoom: number };

  // ui state
  viewMode: 'canvas' | 'mindmap';
  selectedCardId: string | null;
  isConnecting: boolean;
  pendingConnectionSource: string | null;
  isPanMode: boolean;
  searchQuery: string;
  isDarkMode: boolean;
}
```

## actions

### card actions
- `addCard(partial)` - create new card, returns id
- `updateCard(id, updates)` - update card properties
- `deleteCard(id)` - remove card and its connections
- `moveCard(id, x, y)` - update card position
- `duplicateCard(id)` - copy card with offset

### text label actions
- `addTextLabel(partial)` - create new label
- `updateTextLabel(id, updates)` - update label
- `deleteTextLabel(id)` - remove label
- `moveTextLabel(id, x, y)` - update position

### connection actions
- `addConnection(sourceId, targetId, color?)` - create connection
- `deleteConnection(id)` - remove connection
- `setIsConnecting(bool)` - toggle connection mode
- `setPendingConnectionSource(id)` - set first card in connection

### viewport actions
- `setViewport(partial)` - update x, y, or zoom
- `resetViewport()` - reset to default (0, 0, 1)

### ui actions
- `setViewMode(mode)` - switch canvas/mindmap
- `selectCard(id)` - set selected card
- `setSearchQuery(query)` - filter cards
- `toggleDarkMode()` - toggle dark theme
- `setIsPanMode(bool)` - toggle hand/pan mode

### bulk actions
- `addMultipleCards(cards[])` - batch add cards
- `clearAll()` - remove all data
- `loadTemplate(template)` - load a template

## persistence

saved to localstorage key: `brainstormer-storage`

persisted fields:
- cards
- connections
- textLabels
- viewport
- viewMode
- isDarkMode

## undo/redo

tracked fields (via zundo partialize):
- cards
- connections
- textLabels

history limit: 50 states

access via `useTemporalStore`:
```typescript
const { undo, redo, pastStates, futureStates } = useTemporalStore(state => state);
```

## usage examples

```typescript
// read state
const cards = useBrainstormStore(state => state.cards);

// call action
const addCard = useBrainstormStore(state => state.addCard);
addCard({ title: 'new idea', x: 100, y: 100 });

// get state outside react
const { cards } = useBrainstormStore.getState();
```
