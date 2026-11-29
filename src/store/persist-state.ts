import { showAlert } from '../ui/message/show-alert';
import { getStorageKey } from './get-storage-key';
import { AppState } from './types';

export const persistState = (state: AppState) => {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    window.localStorage.setItem(getStorageKey(state.sourcePath), JSON.stringify(state));
  } catch (error) {
    showAlert(`Unable to save app state.   ${error}`);
  }
};
