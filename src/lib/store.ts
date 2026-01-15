import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { temporal } from 'zundo';
import { useStore } from 'zustand';
import { IdeaCard, Connection, TextLabel, Viewport, ViewMode, CARD_COLORS, TEXT_COLORS, CardGroup } from '@/types';
import { v4 as uuidv4 } from 'uuid';

interface BrainstormState {
  cards: IdeaCard[];
  connections: Connection[];
  textLabels: TextLabel[];
  cardGroups: CardGroup[];
  viewport: Viewport;
  viewMode: ViewMode;
  selectedCardIds: string[];
  isConnecting: boolean;
  pendingConnectionSource: string | null;
  isPanMode: boolean;
  searchQuery: string;
  isDarkMode: boolean;
  isSelecting: boolean;
  selectionBox: { startX: number; startY: number; endX: number; endY: number } | null;
  snapToGrid: boolean;
  gridSize: number;
}

interface BrainstormActions {
  // Card actions
  addCard: (card: Partial<IdeaCard>) => string;
  updateCard: (id: string, updates: Partial<IdeaCard>) => void;
  deleteCard: (id: string) => void;
  moveCard: (id: string, x: number, y: number) => void;
  duplicateCard: (id: string) => string | null;

  // Text label actions
  addTextLabel: (label: Partial<TextLabel>) => string;
  updateTextLabel: (id: string, updates: Partial<TextLabel>) => void;
  deleteTextLabel: (id: string) => void;
  moveTextLabel: (id: string, x: number, y: number) => void;

  // Connection actions
  addConnection: (sourceId: string, targetId: string, color?: string) => void;
  deleteConnection: (id: string) => void;
  setIsConnecting: (isConnecting: boolean) => void;
  setPendingConnectionSource: (id: string | null) => void;
  setIsPanMode: (isPanMode: boolean) => void;

  // Viewport actions
  setViewport: (viewport: Partial<Viewport>) => void;
  resetViewport: () => void;
  zoomToFit: () => void;

  // View mode
  setViewMode: (mode: ViewMode) => void;

  // Selection - multi-select support
  selectCard: (id: string | null, addToSelection?: boolean) => void;
  selectCards: (ids: string[]) => void;
  selectAll: () => void;
  clearSelection: () => void;
  toggleCardSelection: (id: string) => void;
  setSelectionBox: (box: { startX: number; startY: number; endX: number; endY: number } | null) => void;
  setIsSelecting: (isSelecting: boolean) => void;
  selectCardsInBox: () => void;

  // Batch operations
  deleteSelectedCards: () => void;
  duplicateSelectedCards: () => void;
  moveSelectedCards: (deltaX: number, deltaY: number) => void;
  updateSelectedCards: (updates: Partial<IdeaCard>) => void;

  // Card groups
  addCardGroup: (group: Partial<CardGroup>) => string;
  updateCardGroup: (id: string, updates: Partial<CardGroup>) => void;
  deleteCardGroup: (id: string) => void;
  groupSelectedCards: () => string | null;
  ungroupCards: (groupId: string) => void;

  // Search
  setSearchQuery: (query: string) => void;

  // Dark mode
  toggleDarkMode: () => void;

  // Grid snap
  toggleSnapToGrid: () => void;
  setGridSize: (size: number) => void;

  // Bulk actions
  addMultipleCards: (cards: Partial<IdeaCard>[]) => void;
  clearAll: () => void;
  loadTemplate: (template: { cards: Partial<IdeaCard>[]; textLabels?: Partial<TextLabel>[]; connections?: { sourceIndex: number; targetIndex: number }[] }) => void;
}

type BrainstormStore = BrainstormState & BrainstormActions;

const DEFAULT_VIEWPORT: Viewport = { x: 0, y: 0, zoom: 1 };

export const useBrainstormStore = create<BrainstormStore>()(
  persist(
    temporal(
      (set, get) => ({
        // Initial state
        cards: [],
        connections: [],
        textLabels: [],
        cardGroups: [],
        viewport: DEFAULT_VIEWPORT,
        viewMode: 'canvas',
        selectedCardIds: [],
        isConnecting: false,
        pendingConnectionSource: null,
        isPanMode: false,
        searchQuery: '',
        isDarkMode: false,
        isSelecting: false,
        selectionBox: null,
        snapToGrid: false,
        gridSize: 20,

        // Card actions
        addCard: (card) => {
          const id = uuidv4();
          const newCard: IdeaCard = {
            id,
            title: card.title || 'New Idea',
            description: card.description || '',
            x: card.x ?? Math.random() * 400 + 100,
            y: card.y ?? Math.random() * 300 + 100,
            width: card.width ?? 256,
            height: card.height ?? 120,
            color: card.color || CARD_COLORS[Math.floor(Math.random() * CARD_COLORS.length)],
            textColor: card.textColor || TEXT_COLORS[0],
            tags: card.tags || [],
            isAIGenerated: card.isAIGenerated || false,
            parentId: card.parentId,
            createdAt: Date.now(),
          };
          set((state) => ({ cards: [...state.cards, newCard] }));
          return id;
        },

        updateCard: (id, updates) => {
          set((state) => ({
            cards: state.cards.map((card) =>
              card.id === id ? { ...card, ...updates } : card
            ),
          }));
        },

        deleteCard: (id) => {
          set((state) => ({
            cards: state.cards.filter((card) => card.id !== id),
            connections: state.connections.filter(
              (conn) => conn.sourceId !== id && conn.targetId !== id
            ),
            selectedCardIds: state.selectedCardIds.filter((cid) => cid !== id),
          }));
        },

        moveCard: (id, x, y) => {
          set((state) => ({
            cards: state.cards.map((card) =>
              card.id === id ? { ...card, x, y } : card
            ),
          }));
        },

        duplicateCard: (id) => {
          const card = get().cards.find((c) => c.id === id);
          if (!card) return null;

          const newId = uuidv4();
          const newCard: IdeaCard = {
            ...card,
            id: newId,
            x: card.x + 30,
            y: card.y + 30,
            createdAt: Date.now(),
          };
          set((state) => ({ cards: [...state.cards, newCard] }));
          return newId;
        },

        // Text label actions
        addTextLabel: (label) => {
          const id = uuidv4();
          const newLabel: TextLabel = {
            id,
            text: label.text || 'Text',
            x: label.x ?? Math.random() * 400 + 100,
            y: label.y ?? Math.random() * 300 + 100,
            fontSize: label.fontSize ?? 16,
            color: label.color || TEXT_COLORS[0],
            createdAt: Date.now(),
          };
          set((state) => ({ textLabels: [...state.textLabels, newLabel] }));
          return id;
        },

        updateTextLabel: (id, updates) => {
          set((state) => ({
            textLabels: state.textLabels.map((label) =>
              label.id === id ? { ...label, ...updates } : label
            ),
          }));
        },

        deleteTextLabel: (id) => {
          set((state) => ({
            textLabels: state.textLabels.filter((label) => label.id !== id),
          }));
        },

        moveTextLabel: (id, x, y) => {
          set((state) => ({
            textLabels: state.textLabels.map((label) =>
              label.id === id ? { ...label, x, y } : label
            ),
          }));
        },

        // Connection actions
        addConnection: (sourceId, targetId, color = '#666666') => {
          const existing = get().connections.find(
            (c) => (c.sourceId === sourceId && c.targetId === targetId) ||
                   (c.sourceId === targetId && c.targetId === sourceId)
          );
          if (existing || sourceId === targetId) return;

          const id = uuidv4();
          set((state) => ({
            connections: [...state.connections, { id, sourceId, targetId, color }],
          }));
        },

        deleteConnection: (id) => {
          set((state) => ({
            connections: state.connections.filter((conn) => conn.id !== id),
          }));
        },

        setIsConnecting: (isConnecting) => {
          set({ isConnecting, pendingConnectionSource: null, isPanMode: false });
        },

        setPendingConnectionSource: (id) => {
          set({ pendingConnectionSource: id });
        },

        setIsPanMode: (isPanMode) => {
          set({ isPanMode, isConnecting: false, pendingConnectionSource: null });
        },

        // Viewport actions
        setViewport: (viewport) => {
          set((state) => ({
            viewport: { ...state.viewport, ...viewport },
          }));
        },

        resetViewport: () => {
          set({ viewport: DEFAULT_VIEWPORT });
        },

        zoomToFit: () => {
          // Guard against SSR
          if (typeof window === 'undefined') return;

          const { cards, textLabels } = get();
          if (cards.length === 0 && textLabels.length === 0) {
            set({ viewport: DEFAULT_VIEWPORT });
            return;
          }

          let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;

          cards.forEach((card) => {
            minX = Math.min(minX, card.x);
            minY = Math.min(minY, card.y);
            maxX = Math.max(maxX, card.x + (card.width || 256));
            maxY = Math.max(maxY, card.y + (card.height || 120));
          });

          textLabels.forEach((label) => {
            minX = Math.min(minX, label.x);
            minY = Math.min(minY, label.y);
            maxX = Math.max(maxX, label.x + 100);
            maxY = Math.max(maxY, label.y + 30);
          });

          const padding = 100;
          const contentWidth = maxX - minX + padding * 2;
          const contentHeight = maxY - minY + padding * 2;
          const viewWidth = window.innerWidth;
          const viewHeight = window.innerHeight;

          const zoom = Math.min(
            Math.min(viewWidth / contentWidth, viewHeight / contentHeight),
            1
          );

          const x = (viewWidth - contentWidth * zoom) / 2 - minX * zoom + padding * zoom;
          const y = (viewHeight - contentHeight * zoom) / 2 - minY * zoom + padding * zoom;

          set({ viewport: { x, y, zoom: Math.max(0.25, zoom) } });
        },

        // View mode
        setViewMode: (mode) => {
          set({ viewMode: mode });
        },

        // Selection - multi-select support
        selectCard: (id, addToSelection = false) => {
          if (id === null) {
            set({ selectedCardIds: [] });
          } else if (addToSelection) {
            set((state) => ({
              selectedCardIds: state.selectedCardIds.includes(id)
                ? state.selectedCardIds
                : [...state.selectedCardIds, id],
            }));
          } else {
            set({ selectedCardIds: [id] });
          }
        },

        selectCards: (ids) => {
          set({ selectedCardIds: ids });
        },

        selectAll: () => {
          set((state) => ({ selectedCardIds: state.cards.map((c) => c.id) }));
        },

        clearSelection: () => {
          set({ selectedCardIds: [] });
        },

        toggleCardSelection: (id) => {
          set((state) => ({
            selectedCardIds: state.selectedCardIds.includes(id)
              ? state.selectedCardIds.filter((cid) => cid !== id)
              : [...state.selectedCardIds, id],
          }));
        },

        setSelectionBox: (box) => {
          set({ selectionBox: box });
        },

        setIsSelecting: (isSelecting) => {
          set({ isSelecting });
        },

        selectCardsInBox: () => {
          const { selectionBox, cards, viewport } = get();
          if (!selectionBox) return;

          const { startX, startY, endX, endY } = selectionBox;
          const boxLeft = Math.min(startX, endX);
          const boxRight = Math.max(startX, endX);
          const boxTop = Math.min(startY, endY);
          const boxBottom = Math.max(startY, endY);

          const selectedIds = cards.filter((card) => {
            const cardLeft = card.x * viewport.zoom + viewport.x;
            const cardTop = card.y * viewport.zoom + viewport.y;
            const cardRight = cardLeft + (card.width || 256) * viewport.zoom;
            const cardBottom = cardTop + (card.height || 120) * viewport.zoom;

            return (
              cardLeft < boxRight &&
              cardRight > boxLeft &&
              cardTop < boxBottom &&
              cardBottom > boxTop
            );
          }).map((c) => c.id);

          set({ selectedCardIds: selectedIds, selectionBox: null, isSelecting: false });
        },

        // Batch operations
        deleteSelectedCards: () => {
          const { selectedCardIds } = get();
          set((state) => ({
            cards: state.cards.filter((card) => !selectedCardIds.includes(card.id)),
            connections: state.connections.filter(
              (conn) => !selectedCardIds.includes(conn.sourceId) && !selectedCardIds.includes(conn.targetId)
            ),
            selectedCardIds: [],
          }));
        },

        duplicateSelectedCards: () => {
          const { selectedCardIds, cards } = get();
          const newCards: IdeaCard[] = [];
          const newIds: string[] = [];

          selectedCardIds.forEach((id) => {
            const card = cards.find((c) => c.id === id);
            if (card) {
              const newId = uuidv4();
              newIds.push(newId);
              newCards.push({
                ...card,
                id: newId,
                x: card.x + 30,
                y: card.y + 30,
                createdAt: Date.now(),
              });
            }
          });

          set((state) => ({
            cards: [...state.cards, ...newCards],
            selectedCardIds: newIds,
          }));
        },

        moveSelectedCards: (deltaX, deltaY) => {
          const { selectedCardIds } = get();
          set((state) => ({
            cards: state.cards.map((card) =>
              selectedCardIds.includes(card.id)
                ? { ...card, x: card.x + deltaX, y: card.y + deltaY }
                : card
            ),
          }));
        },

        updateSelectedCards: (updates) => {
          const { selectedCardIds } = get();
          set((state) => ({
            cards: state.cards.map((card) =>
              selectedCardIds.includes(card.id)
                ? { ...card, ...updates }
                : card
            ),
          }));
        },

        // Card groups
        addCardGroup: (group) => {
          const id = uuidv4();
          const newGroup: CardGroup = {
            id,
            label: group.label || 'Group',
            x: group.x ?? 0,
            y: group.y ?? 0,
            width: group.width ?? 300,
            height: group.height ?? 200,
            color: group.color || '#e5e7eb',
            isCollapsed: false,
            createdAt: Date.now(),
          };
          set((state) => ({ cardGroups: [...state.cardGroups, newGroup] }));
          return id;
        },

        updateCardGroup: (id, updates) => {
          set((state) => ({
            cardGroups: state.cardGroups.map((group) =>
              group.id === id ? { ...group, ...updates } : group
            ),
          }));
        },

        deleteCardGroup: (id) => {
          set((state) => ({
            cardGroups: state.cardGroups.filter((group) => group.id !== id),
            cards: state.cards.map((card) =>
              card.groupId === id ? { ...card, groupId: undefined } : card
            ),
          }));
        },

        groupSelectedCards: () => {
          const { selectedCardIds, cards } = get();
          if (selectedCardIds.length < 2) return null;

          const selectedCards = cards.filter((c) => selectedCardIds.includes(c.id));
          let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;

          selectedCards.forEach((card) => {
            minX = Math.min(minX, card.x);
            minY = Math.min(minY, card.y);
            maxX = Math.max(maxX, card.x + (card.width || 256));
            maxY = Math.max(maxY, card.y + (card.height || 120));
          });

          const padding = 20;
          const groupId = uuidv4();
          const newGroup: CardGroup = {
            id: groupId,
            label: 'Group',
            x: minX - padding,
            y: minY - padding - 30,
            width: maxX - minX + padding * 2,
            height: maxY - minY + padding * 2 + 30,
            color: '#e5e7eb',
            isCollapsed: false,
            createdAt: Date.now(),
          };

          set((state) => ({
            cardGroups: [...state.cardGroups, newGroup],
            cards: state.cards.map((card) =>
              selectedCardIds.includes(card.id) ? { ...card, groupId } : card
            ),
          }));

          return groupId;
        },

        ungroupCards: (groupId) => {
          set((state) => ({
            cardGroups: state.cardGroups.filter((g) => g.id !== groupId),
            cards: state.cards.map((card) =>
              card.groupId === groupId ? { ...card, groupId: undefined } : card
            ),
          }));
        },

        // Search
        setSearchQuery: (query) => {
          set({ searchQuery: query });
        },

        // Dark mode
        toggleDarkMode: () => {
          set((state) => ({ isDarkMode: !state.isDarkMode }));
        },

        // Grid snap
        toggleSnapToGrid: () => {
          set((state) => ({ snapToGrid: !state.snapToGrid }));
        },

        setGridSize: (size) => {
          set({ gridSize: size });
        },

        // Bulk actions
        addMultipleCards: (cards) => {
          const newCards = cards.map((card, index) => ({
            id: uuidv4(),
            title: card.title || 'New Idea',
            description: card.description || '',
            x: card.x ?? 150 + (index % 3) * 280,
            y: card.y ?? 150 + Math.floor(index / 3) * 200,
            width: card.width ?? 256,
            height: card.height ?? 120,
            color: card.color || CARD_COLORS[index % CARD_COLORS.length],
            textColor: card.textColor || TEXT_COLORS[0],
            tags: card.tags || [],
            isAIGenerated: card.isAIGenerated || false,
            parentId: card.parentId,
            createdAt: Date.now() + index,
          }));
          set((state) => ({ cards: [...state.cards, ...newCards] }));
        },

        clearAll: () => {
          set({ cards: [], connections: [], textLabels: [], cardGroups: [], selectedCardIds: [] });
        },

        loadTemplate: (template) => {
          const cardIds: string[] = [];
          const newCards = template.cards.map((card, index) => {
            const id = uuidv4();
            cardIds.push(id);
            return {
              id,
              title: card.title || 'New Idea',
              description: card.description || '',
              x: card.x ?? 150 + (index % 3) * 300,
              y: card.y ?? 150 + Math.floor(index / 3) * 180,
              width: card.width ?? 256,
              height: card.height ?? 120,
              color: card.color || CARD_COLORS[index % CARD_COLORS.length],
              textColor: card.textColor || TEXT_COLORS[0],
              tags: card.tags || [],
              isAIGenerated: false,
              createdAt: Date.now() + index,
            };
          });

          const newLabels = (template.textLabels || []).map((label) => ({
            id: uuidv4(),
            text: label.text || 'Text',
            x: label.x ?? 100,
            y: label.y ?? 100,
            fontSize: label.fontSize ?? 20,
            color: label.color || TEXT_COLORS[0],
            createdAt: Date.now(),
          }));

          const newConnections = (template.connections || []).map((conn) => ({
            id: uuidv4(),
            sourceId: cardIds[conn.sourceIndex] || '',
            targetId: cardIds[conn.targetIndex] || '',
            color: '#666666',
          })).filter((c) => c.sourceId && c.targetId);

          set((state) => ({
            cards: [...state.cards, ...newCards],
            textLabels: [...state.textLabels, ...newLabels],
            connections: [...state.connections, ...newConnections],
          }));
        },
      }),
      {
        partialize: (state) => ({
          cards: state.cards,
          connections: state.connections,
          textLabels: state.textLabels,
          cardGroups: state.cardGroups,
        }),
        limit: 50,
      }
    ),
    {
      name: 'brainstormer-storage',
      partialize: (state) => ({
        cards: state.cards,
        connections: state.connections,
        textLabels: state.textLabels,
        cardGroups: state.cardGroups,
        viewport: state.viewport,
        viewMode: state.viewMode,
        isDarkMode: state.isDarkMode,
      }),
    }
  )
);

// Export temporal store for undo/redo
type TemporalState = {
  pastStates: Partial<BrainstormState>[];
  futureStates: Partial<BrainstormState>[];
  undo: () => void;
  redo: () => void;
  clear: () => void;
};

export const useTemporalStore = <T>(
  selector: (state: TemporalState) => T
): T => useStore(useBrainstormStore.temporal, selector);
