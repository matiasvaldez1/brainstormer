import { CARD_COLORS } from '@/types';

export interface Template {
  id: string;
  name: string;
  description: string;
  cards: {
    title: string;
    description: string;
    x: number;
    y: number;
    color: string;
  }[];
  textLabels?: {
    text: string;
    x: number;
    y: number;
    fontSize: number;
  }[];
  connections?: {
    sourceIndex: number;
    targetIndex: number;
  }[];
}

export const TEMPLATES: Template[] = [
  {
    id: 'swot',
    name: 'SWOT Analysis',
    description: 'Strengths, Weaknesses, Opportunities, Threats',
    textLabels: [
      { text: 'SWOT Analysis', x: 400, y: 50, fontSize: 24 },
    ],
    cards: [
      { title: 'Strengths', description: 'Internal positive factors', x: 100, y: 120, color: '#d1fae5' },
      { title: 'Weaknesses', description: 'Internal negative factors', x: 400, y: 120, color: '#fce7f3' },
      { title: 'Opportunities', description: 'External positive factors', x: 100, y: 300, color: '#dbeafe' },
      { title: 'Threats', description: 'External negative factors', x: 400, y: 300, color: '#fef3c7' },
    ],
    connections: [],
  },
  {
    id: 'pros-cons',
    name: 'Pros & Cons',
    description: 'Compare advantages and disadvantages',
    textLabels: [
      { text: 'Pros & Cons', x: 300, y: 50, fontSize: 24 },
      { text: 'PROS', x: 150, y: 100, fontSize: 18 },
      { text: 'CONS', x: 450, y: 100, fontSize: 18 },
    ],
    cards: [
      { title: 'Pro 1', description: 'Add your first advantage', x: 80, y: 150, color: '#d1fae5' },
      { title: 'Pro 2', description: 'Add your second advantage', x: 80, y: 300, color: '#d1fae5' },
      { title: 'Pro 3', description: 'Add your third advantage', x: 80, y: 450, color: '#d1fae5' },
      { title: 'Con 1', description: 'Add your first disadvantage', x: 380, y: 150, color: '#fce7f3' },
      { title: 'Con 2', description: 'Add your second disadvantage', x: 380, y: 300, color: '#fce7f3' },
      { title: 'Con 3', description: 'Add your third disadvantage', x: 380, y: 450, color: '#fce7f3' },
    ],
    connections: [],
  },
  {
    id: 'mind-map',
    name: 'Mind Map',
    description: 'Central idea with branching thoughts',
    cards: [
      { title: 'Central Idea', description: 'Your main topic goes here', x: 300, y: 250, color: '#f3e8ff' },
      { title: 'Branch 1', description: 'First related concept', x: 50, y: 100, color: '#dbeafe' },
      { title: 'Branch 2', description: 'Second related concept', x: 550, y: 100, color: '#d1fae5' },
      { title: 'Branch 3', description: 'Third related concept', x: 50, y: 400, color: '#fef3c7' },
      { title: 'Branch 4', description: 'Fourth related concept', x: 550, y: 400, color: '#fce7f3' },
    ],
    connections: [
      { sourceIndex: 0, targetIndex: 1 },
      { sourceIndex: 0, targetIndex: 2 },
      { sourceIndex: 0, targetIndex: 3 },
      { sourceIndex: 0, targetIndex: 4 },
    ],
  },
  {
    id: 'brainstorm',
    name: 'Brainstorm Session',
    description: 'Free-form idea collection',
    textLabels: [
      { text: 'Brainstorm: [Your Topic]', x: 250, y: 50, fontSize: 20 },
      { text: '💡 Ideas', x: 100, y: 100, fontSize: 16 },
    ],
    cards: [
      { title: 'Idea 1', description: 'Your first idea', x: 80, y: 150, color: CARD_COLORS[0] },
      { title: 'Idea 2', description: 'Your second idea', x: 380, y: 150, color: CARD_COLORS[1] },
      { title: 'Idea 3', description: 'Your third idea', x: 80, y: 320, color: CARD_COLORS[2] },
      { title: 'Idea 4', description: 'Your fourth idea', x: 380, y: 320, color: CARD_COLORS[3] },
    ],
    connections: [],
  },
  {
    id: 'user-journey',
    name: 'User Journey',
    description: 'Map out user experience steps',
    textLabels: [
      { text: 'User Journey Map', x: 350, y: 50, fontSize: 22 },
    ],
    cards: [
      { title: '1. Awareness', description: 'User discovers the product', x: 50, y: 150, color: '#dbeafe' },
      { title: '2. Consideration', description: 'User evaluates options', x: 250, y: 150, color: '#d1fae5' },
      { title: '3. Decision', description: 'User makes a choice', x: 450, y: 150, color: '#fef3c7' },
      { title: '4. Retention', description: 'User continues using', x: 650, y: 150, color: '#f3e8ff' },
    ],
    connections: [
      { sourceIndex: 0, targetIndex: 1 },
      { sourceIndex: 1, targetIndex: 2 },
      { sourceIndex: 2, targetIndex: 3 },
    ],
  },
  {
    id: 'retrospective',
    name: 'Sprint Retrospective',
    description: 'What went well, what to improve',
    textLabels: [
      { text: 'Sprint Retrospective', x: 280, y: 50, fontSize: 22 },
    ],
    cards: [
      { title: '✅ Went Well', description: 'Successes this sprint', x: 80, y: 120, color: '#d1fae5' },
      { title: '🔧 To Improve', description: 'Areas for improvement', x: 380, y: 120, color: '#fef3c7' },
      { title: '💡 Ideas', description: 'New ideas to try', x: 80, y: 300, color: '#dbeafe' },
      { title: '❓ Questions', description: 'Open questions', x: 380, y: 300, color: '#f3e8ff' },
    ],
    connections: [],
  },
];
