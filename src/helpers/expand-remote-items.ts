import type { DeckConfig, TaskData } from '../types';
import { isValidUrl } from '../utils/is-valid-url';
import { loadRemoteData } from './load-remote-data';

// Expands any remote data references within a group of task items, merging their config data into a single object.
export const expandRemoteItems = async (group: [DeckConfig, ...TaskData[]]): Promise<[DeckConfig, ...TaskData[]]> => {
  const [groupConfig, ...items] = group;
  const expandedItems: TaskData[] = [];
  let deckConfig = groupConfig;

  for (const item of items) {
    if (item.task && item.solution === '' && isValidUrl(item.task)) {
      const remoteData = await loadRemoteData(item.task);
      if (remoteData == null) {
        continue;
      }

      const [remoteConfig, ...remoteItems] = remoteData;
      deckConfig = { ...deckConfig, ...remoteConfig };
      expandedItems.push(...remoteItems);
      continue;
    }

    expandedItems.push(item);
  }

  return [deckConfig, ...expandedItems];
};
