import type { DeckConfig, HistoryItem, TaskItem } from '../types';

export type AppState = {
  sourcePath: string;
  deckConfig: DeckConfig;
  items: TaskItem[];
  resultItems?: TaskItem[];
  customData: string;
  resolvedCustomData?: string;
  initializing: boolean;
  startTime: number;
  ratingTotal: number;
  ratingCount: number;
  completedCharCount?: number;
  responseLinkCounts?: Record<string, number>;
  selectedTopics: string[];
  remainingIds: number[];
  currentId: number | null;
  history: HistoryItem[];
  scrollPositions: Record<string, number>;
};

export type ProgressState = {
  pointBalance: number;
  streakStart: number;
  streakEnd: number;
};

export type MosaicState = {
  tiles: Record<string, string>;
  currentColor: string;
  colorOptions: string[];
};
