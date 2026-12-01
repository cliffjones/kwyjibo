import { loadRootData } from './load-root-data';
import type { ProgressState } from '../types';

const toNumber = (value: unknown) => (typeof value === 'number' && Number.isFinite(value) ? value : 0);

// Load tile progress from root data, defaulting missing or invalid fields to 0.
export const loadProgress = (): ProgressState => {
  const rootData = loadRootData();
  return {
    pointBalance: toNumber(rootData.pointBalance),
    streakStart: toNumber(rootData.streakStart),
    streakEnd: toNumber(rootData.streakEnd),
  };
};
