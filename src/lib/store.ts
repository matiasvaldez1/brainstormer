import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { temporal } from 'zundo';
import { useStore } from 'zustand';
import { IdeaCard, Connection, TextLabel, Viewport, ViewMode, CARD_COLORS, TEXT_COLORS } from '@/types';
import { v4 as uuidv4 } from 'uuid';

interface BrainstormState {
  cards: IdeaCard[];
  connections: Connection[];
  textLabels: TextLabel[];
  viewport: Viewport;
  viewMode: ViewMode;
  selectedCardId: string | null;
  isConnecting: boolean;
  pendingConnectionSource: string | null;
  isPanMode: boolean;
  searchQuery: string;
  isDarkMode: boolean;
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

  // View mode
  setViewMode: (mode: ViewMode) => void;

  // Selection
  selectCard: (id: string | null) => void;

  // Search
  setSearchQuery: (query: string) => void;

  // Dark mode
  toggleDarkMode: () => void;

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
        viewport: DEFAULT_VIEWPORT,
        viewMode: 'canvas',
        selectedCardId: null,
        isConnecting: false,
        pendingConnectionSource: null,
        isPanMode: false,
        searchQuery: '',
        isDarkMode: false,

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
            selectedCardId: state.selectedCardId === id ? null : state.selectedCardId,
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

        // View mode
        setViewMode: (mode) => {
          set({ viewMode: mode });
        },

        // Selection
        selectCard: (id) => {
          set({ selectedCardId: id });
        },

        // Search
        setSearchQuery: (query) => {
          set({ searchQuery: query });
        },

        // Dark mode
        toggleDarkMode: () => {
          set((state) => ({ isDarkMode: !state.isDarkMode }));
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
          set({ cards: [], connections: [], textLabels: [], selectedCardId: null });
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
