import { DECK_MODES } from '../../helpers/constants';
import { createTaskItem } from '../../helpers/create-task-item';
import { normalizeConfigData } from '../../helpers/normalize-config-data';
import { parseFileData } from '../../helpers/parse-file-data';
import type { ConfigData, HistoryItem, TaskData, TaskItem } from '../../types';
import type { AppState } from '../types';
import { sortItems } from './sort-items';
import { sortItemsByOrder } from './sort-items-by-order';

// Creates the initial app state, optionally using a set of loaded items and custom data.
export const createInitialState = (
  sourcePath = '/',
  configData: ConfigData = {},
  loadedItems: TaskItem[] = [],
  customData = '',
  initializing = true,
  startTime = Date.now(),
  ratingTotal = 0,
  ratingCount = 0,
  resolvedCustomData?: string,
  parsedCustomData?: [ConfigData, ...TaskData[]],
  history: HistoryItem[] = [],
): AppState => {
  const normalizedConfig = normalizeConfigData({ ...configData });
  const shuffled = normalizedConfig.mode === DECK_MODES.mix || normalizedConfig.mode === DECK_MODES.test;
  const items: TaskItem[] = loadedItems.map((item) => ({
    ...item,
    rating: shuffled && item.order != null ? item.order / Number.MAX_SAFE_INTEGER : item.rating,
  }));
  let customConfigData: ConfigData = {};

  if (!initializing) {
    const customDataText = resolvedCustomData || customData;
    const [customConfig, ...customItems] = parsedCustomData ?? parseFileData(customDataText);
    customConfigData = customConfig;

    // Assign custom card IDs after the loaded cards so both sets can share a single state.
    items.push(...customItems.map((item, index) => createTaskItem(item, items.length + index, shuffled)));
  }

  const finalConfig = normalizeConfigData({ ...configData, ...customConfigData });
  const finalShuffled = finalConfig.mode === DECK_MODES.mix || finalConfig.mode === DECK_MODES.test;
  if (finalShuffled) {
    items.forEach((item) => {
      if (item.order != null) {
        item.rating = item.order / Number.MAX_SAFE_INTEGER;
      }
    });
    const sortedItems = sortItems(items);
    items.length = 0;
    items.push(...sortedItems);
  } else {
    const sortedItems = sortItemsByOrder(items);
    items.length = 0;
    items.push(...sortedItems);
  }
  items.forEach((item, index) => {
    item.id = index;
  });

  const ids = items.map(({ id }) => id);

  return {
    configData: finalConfig,
    items,
    customData,
    resolvedCustomData,
    initializing,
    startTime,
    ratingTotal,
    ratingCount,
    sourcePath,
    selectedTopics: [...new Set(items.map(({ topic, task }) => topic || task))],
    remainingIds: ids,
    currentId: ids.length ? ids[0] : null,
    history,
  };
};
