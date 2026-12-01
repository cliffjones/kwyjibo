import { showAlert } from '../../ui/message/helpers/show-alert';
import { getField } from '../../helpers/get-field';
import { getStorageKey } from './get-storage-key';
import { AppState } from '../types';

export const persistState = (state: AppState) => {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    window.localStorage.setItem(getStorageKey(state.sourcePath), JSON.stringify(state));
  } catch (error) {
    showAlert(`${getField(state.configData, 'unableToSaveAppStateMessage')}   ${error}`);
  }
};
