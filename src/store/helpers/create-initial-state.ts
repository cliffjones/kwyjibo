import { DECK_MODES } from '../../helpers/constants';
import { createTaskItem } from '../../helpers/create-task-item';
import { normalizeDeckConfig } from '../../helpers/normalize-deck-config';
import { orderDeckItems } from '../../helpers/order-deck-items';
import { parseFileData } from '../../helpers/parse-file-data';
import type { DeckConfig, HistoryItem, TaskData, TaskItem } from '../../types';
import type { AppState } from '../types';
import { getTopicKey } from './get-topic-key';
import { sortItems } from './sort-items';
import { sortItemsByOrder } from './sort-items-by-order';

// Creates the initial app state, optionally using a set of loaded items and custom data.
export const createInitialState = (
  sourcePath = '/',
  deckConfig: DeckConfig = {},
  loadedItems: TaskItem[] = [],
  customData = '',
  initializing = true,
  startTime = Date.now(),
  ratingTotal = 0,
  ratingCount = 0,
  resolvedCustomData?: string,
  parsedCustomData?: [DeckConfig, ...TaskData[]],
  history: HistoryItem[] = [],
): AppState => {
  const normalizedConfig = normalizeDeckConfig({ ...deckConfig });
  const shuffled = normalizedConfig.mode === DECK_MODES.shuffle || normalizedConfig.mode === DECK_MODES.quiz;
  const items: TaskItem[] = loadedItems.map((item) => ({
    ...item,
    rating: shuffled && item.order != null ? item.order / Number.MAX_SAFE_INTEGER : item.rating,
  }));
  let customDeckConfig: DeckConfig = {};

  if (!initializing) {
    const customDataText = resolvedCustomData || customData;
    const [customConfig, ...customItems] = parsedCustomData ?? parseFileData(customDataText);
    customDeckConfig = customConfig;

    // Assign custom card IDs after the loaded cards so both sets can share a single state.
    items.push(...customItems.map((item, index) => createTaskItem(item, items.length + index, shuffled)));
  }

  const finalConfig = normalizeDeckConfig({ ...deckConfig, ...customDeckConfig });
  const orderedItems = [...orderDeckItems(finalConfig, items)];
  items.length = 0;
  items.push(...orderedItems);
  const finalShuffled = finalConfig.mode === DECK_MODES.shuffle || finalConfig.mode === DECK_MODES.quiz;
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
    deckConfig: finalConfig,
    items,
    customData,
    resolvedCustomData,
    initializing,
    startTime,
    ratingTotal,
    ratingCount,
    sourcePath,
    selectedTopics: [...new Set(items.map(getTopicKey))],
    remainingIds: ids,
    currentId: ids.length ? ids[0] : null,
    history,
  };
};
