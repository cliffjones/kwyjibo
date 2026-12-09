import { createSelector } from '@reduxjs/toolkit';
import { RootState } from '..';
import { getTopicKey } from '../helpers/get-topic-key';

// Selects a set of item counts keyed by each unique topic.
export const selectItemCounts = createSelector([(state: RootState) => state.kwyjibo.items], (items) =>
  items.reduce<Record<string, number>>((counts, item) => {
    const key = getTopicKey(item);
    counts[key] = (counts[key] ?? 0) + 1;
    return counts;
  }, {}),
);
