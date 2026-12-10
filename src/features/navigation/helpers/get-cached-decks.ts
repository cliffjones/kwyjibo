import { normalizeDeckPath } from '../../../helpers/normalize-deck-path';
import { STORAGE_KEY } from '../../../store/constants';
import { isAppState } from '../../../store/helpers/is-app-state';
import { showAlert } from '../../../ui/message/helpers/show-alert';
import type { CachedDeck } from '../types';

// Retrieves a list of cached decks from local storage.
export const getCachedDecks = (): CachedDeck[] => {
  if (typeof window === 'undefined') {
    return [];
  }

  const decks: CachedDeck[] = [];
  const prefix = `${STORAGE_KEY}:`;

  try {
    for (let index = 0; index < window.localStorage.length; index++) {
      const key = window.localStorage.key(index);
      if (!key?.startsWith(prefix)) {
        continue;
      }

      const serializedState = window.localStorage.getItem(key);
      if (serializedState == null) {
        continue;
      }
      let state: unknown;
      try {
        state = JSON.parse(serializedState);
      } catch {
        continue;
      }
      if (!isAppState(state)) {
        continue;
      }

      const path = normalizeDeckPath(state.sourcePath);
      decks.push({ path, title: state.deckConfig.title?.trim() || undefined });
    }
  } catch (error) {
    showAlert(`Unable to read cached decks.   ${error}`);
    return [];
  }

  return decks;
};
