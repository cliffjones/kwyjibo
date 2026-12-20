import type { DeckConfig, TaskData } from '../types';
import { DECK_MODES, ITEM_TYPES } from './constants';

export const orderDeckItems = <T extends TaskData>(deckConfig: DeckConfig, items: T[]): T[] => {
  if (deckConfig.ordered !== true && deckConfig.mode !== DECK_MODES.book) {
    return items;
  }

  let topicIndex = 0;
  let taskIndex = 0;
  let currentTopic = '';
  let currentTopicOrder: number | undefined;
  let hasCurrentTopic = false;

  return items.map((item) => {
    if (item.type === ITEM_TYPES.result) {
      return item;
    }

    const topic = item.topic ?? '';
    const topicChanged =
      !hasCurrentTopic ||
      topic !== currentTopic ||
      (item.topicOrder != null && currentTopicOrder !== item.topicOrder);
    if (topicChanged) {
      hasCurrentTopic = true;
      if (topic) {
        topicIndex++;
      }
      taskIndex = 0;
      currentTopic = topic;
      currentTopicOrder = item.topicOrder ?? (topic ? topicIndex : undefined);
    }
    taskIndex++;

    return {
      ...item,
      ...(item.topic && currentTopicOrder != null ? { topicOrder: currentTopicOrder } : {}),
      order: item.order ?? (deckConfig.mode === DECK_MODES.game && taskIndex === 1 ? -1 : taskIndex),
    };
  });
};
