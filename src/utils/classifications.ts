import type { MoveClassification } from '../types/chess';

export interface ClassificationMeta {
  label: string;
  symbol: string;
  color: string;
  bg: string;
  textColor: string;
}

export const CLASSIFICATION_META: Record<MoveClassification, ClassificationMeta> = {
  brilliant: {
    label: 'Brilliant',
    symbol: '!!',
    color: '#1baca6',
    bg: 'rgba(27, 172, 166, 0.16)',
    textColor: '#26c6da',
  },
  great: {
    label: 'Great',
    symbol: '!',
    color: '#5c8bb0',
    bg: 'rgba(92, 139, 176, 0.18)',
    textColor: '#74b3e7',
  },
  best: {
    label: 'Best',
    symbol: '★',
    color: '#81b64c',
    bg: 'rgba(129, 182, 76, 0.18)',
    textColor: '#9bc963',
  },
  excellent: {
    label: 'Excellent',
    symbol: '✓',
    color: '#96bc4b',
    bg: 'rgba(150, 188, 75, 0.14)',
    textColor: '#a6cc5e',
  },
  good: {
    label: 'Good',
    symbol: '✓',
    color: '#95a86b',
    bg: 'rgba(149, 168, 107, 0.14)',
    textColor: '#b3c489',
  },
  book: {
    label: 'Book',
    symbol: '📖',
    color: '#a88865',
    bg: 'rgba(168, 136, 101, 0.18)',
    textColor: '#d5b288',
  },
  inaccuracy: {
    label: 'Inaccuracy',
    symbol: '?!',
    color: '#f7c631',
    bg: 'rgba(247, 198, 49, 0.16)',
    textColor: '#f7c631',
  },
  mistake: {
    label: 'Mistake',
    symbol: '?',
    color: '#e6912c',
    bg: 'rgba(230, 145, 44, 0.18)',
    textColor: '#f0a23b',
  },
  miss: {
    label: 'Miss',
    symbol: '✕',
    color: '#db6b5c',
    bg: 'rgba(219, 107, 92, 0.18)',
    textColor: '#eb7f70',
  },
  blunder: {
    label: 'Blunder',
    symbol: '??',
    color: '#ca3431',
    bg: 'rgba(202, 52, 49, 0.2)',
    textColor: '#ef5350',
  },
};

export const CLASSIFICATION_ORDER: MoveClassification[] = [
  'brilliant',
  'great',
  'best',
  'excellent',
  'good',
  'book',
  'inaccuracy',
  'mistake',
  'miss',
  'blunder',
];
