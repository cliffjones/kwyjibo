import { parseJson } from '../../helpers/parse-json';
import { getStorageKey } from './get-storage-key';
import { isAppState } from './is-app-state';
import { AppState } from '../types';

// Loads the persisted app state from local storage, if available and valid.
// @todo Remove the legacy lightMode property after existing route states have been migrated.
export const loadPersistedState = (sourcePath: string): (AppState & { lightMode?: unknown }) | null => {
  if (typeof window === 'undefined') {
    return null;
  }

  const serializedState = window.localStorage.getItem(getStorageKey(sourcePath));
  if (serializedState == null) {
    return null;
  }

  const state = parseJson(serializedState);
  if (isAppState(state)) {
    return state;
  }

  return null;
};
