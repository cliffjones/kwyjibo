import { getField } from '../../helpers/get-field';
import { showAlert } from '../../ui/message/helpers/show-alert';
import { AppState } from '../types';
import { getStorageKey } from './get-storage-key';

export const persistState = (state: AppState) => {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    window.localStorage.setItem(getStorageKey(state.sourcePath), JSON.stringify(state));
  } catch (error) {
    showAlert(`${getField(state.deckConfig, 'unableToSaveAppStateMessage')}   ${error}`);
  }
};
