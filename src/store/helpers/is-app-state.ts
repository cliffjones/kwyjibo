import { isDeckConfig } from '../../helpers/is-deck-config';
import { isPlainObject } from '../../utils/is-plain-object';
import type { AppState } from '../types';
import { isHistoryItem } from './is-history-item';
import { isTaskItem } from './is-task-item';

export const isAppState = (value: unknown): value is AppState => {
  if (!isPlainObject(value)) {
    return false;
  }
  const state = value as Record<string, unknown>;

  if (typeof state.sourcePath !== 'string') {
    return false;
  }

  if (!isDeckConfig(state.deckConfig)) {
    return false;
  }

  if (!Array.isArray(state.items) || !state.items.every(isTaskItem)) {
    return false;
  }

  if (state.resultItems != null && (!Array.isArray(state.resultItems) || !state.resultItems.every(isTaskItem))) {
    return false;
  }

  if (!Array.isArray(state.history) || !state.history.every(isHistoryItem)) {
    return false;
  }

  if (typeof state.customData !== 'string') {
    return false;
  }

  if (state.resolvedCustomData != null && typeof state.resolvedCustomData !== 'string') {
    return false;
  }

  if (
    !isPlainObject(state.scrollPositions) ||
    !Object.values(state.scrollPositions).every(
      (position) => typeof position === 'number' && Number.isFinite(position) && position >= 0 && position <= 100,
    )
  ) {
    return false;
  }

  if (typeof state.initializing !== 'boolean') {
    return false;
  }

  if (typeof state.startTime !== 'number') {
    return false;
  }

  if (typeof state.ratingTotal !== 'number') {
    return false;
  }

  if (typeof state.ratingCount !== 'number') {
    return false;
  }

  if (
    state.completedCharCount != null &&
    (
      typeof state.completedCharCount !== 'number' ||
      !Number.isInteger(state.completedCharCount) ||
      state.completedCharCount < 0
    )
  ) {
    return false;
  }

  if (
    state.responseLinkCounts != null &&
    (
      !isPlainObject(state.responseLinkCounts) ||
      !Object.values(state.responseLinkCounts).every(
        (count) => typeof count === 'number' && Number.isInteger(count) && count >= 0,
      )
    )
  ) {
    return false;
  }

  if (!Array.isArray(state.selectedTopics) || !state.selectedTopics.every((topic) => typeof topic === 'string')) {
    return false;
  }

  if (
    !Array.isArray(state.remainingIds) ||
    !state.remainingIds.every((id) => typeof id === 'number' && Number.isInteger(id))
  ) {
    return false;
  }

  if (state.currentId != null && typeof state.currentId !== 'number') {
    return false;
  }

  // Ensure that `remainingIds` is a subset of the item IDs and that `currentId` makes sense.
  const itemIds = new Set(state.items.map(({ id }) => id));
  const remainingIds = new Set(state.remainingIds);
  return (
    itemIds.size === state.items.length &&
    remainingIds.size === state.remainingIds.length &&
    state.remainingIds.every((id) => itemIds.has(id)) &&
    (state.remainingIds.length ? remainingIds.has(state.currentId) : state.currentId == null)
  );
};
