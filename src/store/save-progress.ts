import { showAlert } from '../ui/message/show-alert';
import { STORAGE_KEY } from './constants';
import { loadRootData } from './load-root-data';
import type { ProgressState } from './types';

export const saveProgress = (progress: ProgressState) => {
  if (typeof window === 'undefined') {
    return;
  }

  const rootData = loadRootData();
  rootData.pointBalance = progress.pointBalance;
  rootData.streakStart = progress.streakStart;
  rootData.streakEnd = progress.streakEnd;

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(rootData));
  } catch (error) {
    showAlert(`Unable to save progress state.   ${error}`);
  }
};
