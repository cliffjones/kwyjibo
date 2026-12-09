import type { DeckConfig, TaskData } from '../types';

export const orderDeckItems = <T extends TaskData>(deckConfig: DeckConfig, items: T[]): T[] => {
  if (deckConfig.ordered !== true) {
    return items;
  }

  let topicIndex = 0;
  let taskIndex = 0;
  let currentTopic = '';
  let currentTopicOrder: number | undefined;
  let hasCurrentTopic = false;

  return items.map((item) => {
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
      order: item.order ?? taskIndex,
    };
  });
};
