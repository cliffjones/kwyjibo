import { loadRemoteData } from '../../../helpers/load-remote-data';
import { normalizeDeckConfig } from '../../../helpers/normalize-deck-config';
import { parseFileData } from '../../../helpers/parse-file-data';
import { trimDataText } from '../../../helpers/trim-data-text';
import type { DeckConfig, TaskData } from '../../../types';
import { isValidUrl } from '../../../utils/is-valid-url';

// Parses a user-supplied data string into a configuration object and an array of task objects.
export const parseCustomData = async (text: string): Promise<[DeckConfig, ...TaskData[]]> => {
  const blocks = text
    .split(/\r?\n\r?\n/)
    .map(trimDataText)
    .filter(Boolean);

  const deckConfig: DeckConfig = {};
  const items: TaskData[] = [];
  const pendingBlocks: string[] = [];

  const flushPendingBlocks = () => {
    if (!pendingBlocks.length) {
      return;
    }

    const [pendingConfig, ...pendingItems] = parseFileData(pendingBlocks.join('\n\n'));
    Object.assign(deckConfig, pendingConfig);
    items.push(...pendingItems);
    pendingBlocks.length = 0;
  };

  for (const block of blocks) {
    const lines = block
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);
    if (lines.length === 1 && isValidUrl(lines[0])) {
      flushPendingBlocks();
      const remoteData = await loadRemoteData(lines[0]);
      if (remoteData == null) {
        continue;
      }

      const [remoteConfig, ...remoteItems] = remoteData;
      Object.assign(deckConfig, remoteConfig);
      items.push(...remoteItems);
      continue;
    }

    pendingBlocks.push(block);
  }

  flushPendingBlocks();

  return [normalizeDeckConfig(deckConfig), ...items];
};
