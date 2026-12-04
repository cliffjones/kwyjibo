import type { ConfigData, HistoryItem, TaskItem } from '../types';

export type AppState = {
  sourcePath: string;
  configData: ConfigData;
  items: TaskItem[];
  customData: string;
  resolvedCustomData?: string;
  initializing: boolean;
  startTime: number;
  ratingTotal: number;
  ratingCount: number;
  selectedTopics: string[];
  remainingIds: number[];
  currentId: number | null;
  history: HistoryItem[];
  /** @todo Make this required once states saved before scroll tracking no longer need support. */
  scrollPositions?: Record<string, number>;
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
