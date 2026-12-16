import { DECK_MODES, ITEM_TYPES } from '../../helpers/constants';
import { createTaskItem } from '../../helpers/create-task-item';
import { normalizeDeckConfig } from '../../helpers/normalize-deck-config';
import { orderDeckItems } from '../../helpers/order-deck-items';
import { parseFileData } from '../../helpers/parse-file-data';
import type { DeckConfig, HistoryItem, TaskData, TaskItem } from '../../types';
import type { AppState } from '../types';
import { getTopicKey, getTopicKeys } from './get-topic-key';
import { sortItems } from './sort-items';
import { sortItemsByOrder } from './sort-items-by-order';
import { sortResultItems } from './sort-result-items';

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
  gameOrderInitialized = false,
): AppState => {
  const normalizedConfig = normalizeDeckConfig({ ...deckConfig });
  const shuffled = normalizedConfig.mode === DECK_MODES.shuffle || normalizedConfig.mode === DECK_MODES.quiz;
  const allItems: TaskItem[] = loadedItems.map((item) => ({
    ...item,
    rating: shuffled && item.order != null ? item.order / Number.MAX_SAFE_INTEGER : item.rating,
  }));
  let customDeckConfig: DeckConfig = {};

  if (!initializing) {
    const customDataText = resolvedCustomData || customData;
    const [customConfig, ...customItems] = parsedCustomData ?? parseFileData(customDataText);
    customDeckConfig = customConfig;

    // Assign custom card IDs after the loaded cards so both sets can share a single state.
    allItems.push(...customItems.map((item, index) => createTaskItem(item, allItems.length + index, shuffled)));
  }

  const finalConfig = normalizeDeckConfig({ ...deckConfig, ...customDeckConfig });
  if (finalConfig.mode === DECK_MODES.game) {
    const gameTopic = (item: TaskItem) => item.topic ? getTopicKey(item) : undefined;
    // Loaded cards may already have been sorted; do not identify their first cards again.
    const seenTopics = new Set(
      gameOrderInitialized ? loadedItems.filter(({ type }) => type !== ITEM_TYPES.result).map(gameTopic) : [],
    );
    allItems.forEach((item, index) => {
      if (item.type === ITEM_TYPES.result) {
        return;
      }
      if (gameOrderInitialized && index < loadedItems.length) {
        return;
      }
      const topic = gameTopic(item);
      if (!seenTopics.has(topic)) {
        item.order ??= -1;
        seenTopics.add(topic);
      }
    });
  }
  const orderedItems = [...orderDeckItems(finalConfig, allItems)];
  const resultItems = sortResultItems(orderedItems.filter(({ type }) => type === ITEM_TYPES.result));
  const items = orderedItems.filter(({ type }) => type !== ITEM_TYPES.result);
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
  } else if (!initializing && finalConfig.mode === DECK_MODES.game && !finalConfig.ordered) {
    for (let index = items.length - 1; index > 0; index--) {
      const randomIndex = Math.floor(Math.random() * (index + 1));
      [items[index], items[randomIndex]] = [items[randomIndex], items[index]];
    }
    items.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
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
    resultItems,
    customData,
    resolvedCustomData,
    initializing,
    startTime,
    ratingTotal,
    ratingCount,
    completedCharCount: 0,
    responseLinkCounts: {},
    sourcePath,
    selectedTopics: getTopicKeys(items),
    remainingIds: ids,
    currentId: ids[0] ?? null,
    history,
    scrollPositions: {},
  };
};
