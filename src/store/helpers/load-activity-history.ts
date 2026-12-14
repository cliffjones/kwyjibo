import { parseJson } from '../../helpers/parse-json';
import type { HistoryItem } from '../../types';
import { STORAGE_KEY } from '../constants';
import { isAppState } from './is-app-state';

export const loadActivityHistory = (
  currentPath: string,
  currentHistory: HistoryItem[],
): HistoryItem[] => {
  if (typeof window === 'undefined') {
    return currentHistory;
  }

  const histories = new Map<string, HistoryItem[]>();
  const prefix = `${STORAGE_KEY}:`;
  for (let index = 0; index < window.localStorage.length; index++) {
    const key = window.localStorage.key(index);
    if (!key?.startsWith(prefix)) {
      continue;
    }

    const serializedState = window.localStorage.getItem(key);
    if (serializedState == null) {
      continue;
    }
    const state = parseJson(serializedState);
    if (isAppState(state)) {
      histories.set(state.sourcePath, state.history);
    }
  }
  histories.set(currentPath, currentHistory);

  return [...histories.values()].flat();
};
