export interface IdeaCard {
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
  groupId?: string;
  createdAt: number;
}

export interface CardGroup {
  id: string;
  label: string;
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
  isCollapsed: boolean;
  createdAt: number;
}

export interface Connection {
  id: string;
  sourceId: string;
  targetId: string;
  color: string;
}

export interface TextLabel {
  id: string;
  text: string;
  x: number;
  y: number;
  fontSize: number;
  color: string;
  createdAt: number;
}

export interface Viewport {
  x: number;
  y: number;
  zoom: number;
}

export type ViewMode = 'canvas' | 'mindmap';

export interface CanvasState {
  cards: IdeaCard[];
  connections: Connection[];
  viewport: Viewport;
  viewMode: ViewMode;
}

export const CARD_COLORS = [
  '#fef3c7', // amber-100
  '#fce7f3', // pink-100
  '#dbeafe', // blue-100
  '#d1fae5', // emerald-100
  '#f3e8ff', // purple-100
  '#fef9c3', // yellow-100
  '#ffedd5', // orange-100
  '#e0e7ff', // indigo-100
] as const;

export const TEXT_COLORS = [
  '#1f2937', // gray-800 (default dark)
  '#991b1b', // red-800
  '#1e40af', // blue-800
  '#166534', // green-800
  '#7c2d12', // orange-800
  '#5b21b6', // purple-800
  '#be185d', // pink-800
  '#ffffff', // white
] as const;

export type CardColor = typeof CARD_COLORS[number];
export type TextColor = typeof TEXT_COLORS[number];
