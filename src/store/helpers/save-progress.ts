import { getField } from '../../helpers/get-field';
import type { ConfigData } from '../../helpers/types';
import { showAlert } from '../../ui/message/helpers/show-alert';
import { STORAGE_KEY } from '../constants';
import { loadRootData } from './load-root-data';
import type { ProgressState } from '../types';

export const saveProgress = (progress: ProgressState, configData: ConfigData = {}) => {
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
    showAlert(`${getField(configData, 'unableToSaveAppStateMessage')}   ${error}`);
  }
};
