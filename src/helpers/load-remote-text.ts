import { isValidUrl } from '../utils/is-valid-url';
import { loadCachedDeckText } from './load-cached-deck-text';

// Loads a remote text file from a given URL, returning the text or null if the load fails.
export const loadRemoteText = async (url: string): Promise<string | null> => {
  if (!isValidUrl(url)) {
    return null;
  }

  try {
    return (await loadCachedDeckText(url)).text;
  } catch {
    return null;
  }
};
