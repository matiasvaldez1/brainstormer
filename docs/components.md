# components

## canvas.tsx

the main infinite canvas component. handles:
- pan (right-click, middle-click, alt+drag, space+drag, hand mode)
- zoom (scroll wheel, zooms toward cursor)
- touch gestures (single finger pan, pinch zoom)
- double-click to add cards
- renders all cards, labels, connections

### props
none - uses zustand store directly

### key state
- `isPanning` - currently dragging canvas
- `startPan` - pan start position
- `spacePressed` - space key held for drag mode
- `lastTouchDistance` - for pinch zoom calculation

---

## ideacard.tsx

draggable idea card with editing capabilities.

### props
```typescript
interface IdeaCardProps {
  card: IdeaCard;
}
```

### features
- drag to move (uses @dnd-kit)
- resize from corner handle
- inline title editing (double-click)
- full edit dialog (pencil icon)
- duplicate (copy icon)
- color pickers (background, text)
- connection mode handling

### state
- `showColors` - background color picker open
- `showTextColors` - text color picker open
- `isResizing` - currently resizing
- `isEditing` - inline title edit mode
- `showEditDialog` - full edit dialog open

---

## textlabel.tsx

standalone text on canvas.

### props
```typescript
interface TextLabelProps {
  label: TextLabel;
}
```

### features
- drag to move
- inline editing (double-click)
- font size adjustment (a+/a- buttons)
- color picker
- delete button

---

## connectionlines.tsx

svg layer rendering all connection lines.

### features
- curved bezier paths between card centers
- dashed stroke style
- endpoint dots
- click to delete
- respects viewport transform

### calculation
```
midX = (source.x + target.x) / 2
midY = (source.y + target.y) / 2 - 50
path = M source Q midpoint target
```

---

## toolbar.tsx

top toolbar with all controls.

### sections
1. logo/title (left)
2. ai generation panel (center)
3. tools (right):
   - undo/redo
   - mode selector (pointer/hand/connect)
   - add card, add text
   - templates
   - zoom controls
   - search
   - dark mode
   - export
   - clear all

---

## minimap.tsx (planned)

small overview of entire canvas showing:
- all cards as small rectangles
- current viewport as highlighted box
- click to navigate

---

## cardgroup.tsx (planned)

container frame for grouping multiple cards:
- draggable frame
- contains cards within bounds
- collapsible
- custom label and color
