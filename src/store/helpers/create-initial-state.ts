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
  const items: TaskItem[] = loadedItems.map((item) => ({ ...item }));
  let customConfigData: ConfigData = {};

  if (!initializing) {
    const customDataText = resolvedCustomData || customData;
    const [customConfig, ...customItems] = parsedCustomData ?? parseFileData(customDataText);
    customConfigData = customConfig;

    // Assign custom card IDs after the loaded cards so both sets can share a single state.
    items.push(...customItems.map((item, index) => createTaskItem(item, items.length + index)));
  }

  const normalizedConfig = normalizeConfigData({ ...configData, ...customConfigData });
  if (normalizedConfig.mode === DECK_MODES.mix || normalizedConfig.mode === DECK_MODES.test) {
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
    configData: normalizedConfig,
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
