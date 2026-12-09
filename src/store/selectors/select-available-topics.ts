import { createSelector } from '@reduxjs/toolkit';
import { RootState } from '..';
import { getTopicKey, getTopicLabel, getTopicOrder } from '../helpers/get-topic-key';

// Selects a unique set of item topics (falling back to the task text when needed).
export const selectAvailableTopics = createSelector([(state: RootState) => state.kwyjibo.items], (items) => {
  const topics = new Map<string, { key: string; label: string; order: number }>();
  items.forEach((item) => {
    const key = getTopicKey(item);
    if (!topics.has(key)) {
      topics.set(key, { key, label: getTopicLabel(item), order: getTopicOrder(item) });
    }
  });

  return [...topics.values()].sort((a, b) => a.order - b.order || a.label.localeCompare(b.label));
});
