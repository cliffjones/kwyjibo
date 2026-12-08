import { DeckConfig, TaskData } from '../types';
import { loadRemoteText } from './load-remote-text';
import { normalizeDeckConfig } from './normalize-deck-config';
import { parseFileData } from './parse-file-data';

// Loads a K-format data file from a remote URL, returning the parsed config and task data.
export const loadRemoteData = async (url: string): Promise<[DeckConfig, ...TaskData[]] | null> => {
  const rawData = await loadRemoteText(url);
  if (rawData == null) {
    return null;
  }

  const [deckConfig, ...items] = parseFileData(rawData);
  return [normalizeDeckConfig(deckConfig), ...items];
};
