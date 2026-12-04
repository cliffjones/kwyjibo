import { createInitialState } from './create-initial-state';
import type { ConfigData, TaskItem } from '../../types';
import type { AppState } from '../types';

export const createResetState = (
  state: AppState,
  path: string,
  [configData, ...items]: [ConfigData, ...TaskItem[]],
): AppState => {
  const nextState = createInitialState(
    path,
    configData,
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
  nextState.selectedTopics = state.selectedTopics;
  nextState.scrollPositions = state.scrollPositions;
  return nextState;
};
