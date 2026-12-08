import { getField } from '../../helpers/get-field';
import type { DeckConfig } from '../../types';
import { showAlert } from '../../ui/message/helpers/show-alert';
import { STORAGE_KEY } from '../constants';
import type { ProgressState } from '../types';
import { loadRootData } from './load-root-data';

export const saveProgress = (progress: ProgressState, deckConfig: DeckConfig = {}) => {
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
    showAlert(`${getField(deckConfig, 'unableToSaveAppStateMessage')}   ${error}`);
  }
};
