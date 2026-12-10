import type { DeckConfig, TaskItem } from '../../types';
import type { AppState } from '../types';
import { createInitialState } from './create-initial-state';

export const createResetState = (
  state: AppState,
  path: string,
  [deckConfig, ...items]: [DeckConfig, ...TaskItem[]],
): AppState => {
  const nextState = createInitialState(
    path,
    deckConfig,
    items,
    state.customData,
    true,
    0,
    0,
    0,
    state.resolvedCustomData,
    undefined,
    state.history,
  );
  if (!nextState.deckConfig.locked) {
    nextState.selectedTopics = state.selectedTopics;
  }
  nextState.scrollPositions = state.scrollPositions;
  return nextState;
};
