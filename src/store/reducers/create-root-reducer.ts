import { combineReducers, createReducer } from '@reduxjs/toolkit';
import { respond, setLightMode, setMosaicTile } from '../actions';
import { ACTIVE_WINDOW_MS } from '../constants';
import { isValidRating } from '../helpers/is-valid-rating';
import type { AppState, MosaicState, ProgressState } from '../types';
import { createAppReducer } from './create-app-reducer';
import { createMosaicReducer } from './create-mosaic-reducer';
import { createTilesEarnedReducer } from './create-tiles-earned-reducer';

export const createRootReducer = (
  initialState: AppState,
  initialMosaic: MosaicState,
  initialProgress: ProgressState,
  tokens: string[],
  initialLightMode: boolean,
) => {
  const combinedReducer = combineReducers({
    kwyjibo: createAppReducer(initialState),
    tokens: (state: string[] = tokens) => state,
    lightMode: createReducer(initialLightMode, (builder) =>
      builder.addCase(setLightMode, (_, action) => action.payload),
    ),
    mosaic: createMosaicReducer(initialMosaic),
    pointBalance: createTilesEarnedReducer(initialProgress.pointBalance),
    streakStart: (state: number = initialProgress.streakStart) => state,
    streakEnd: (state: number = initialProgress.streakEnd) => state,
  });

  return (state: ReturnType<typeof combinedReducer> | undefined, action: Parameters<typeof combinedReducer>[1]) => {
    if (state && setMosaicTile.match(action) && state.pointBalance < 1) {
      return state;
    }
    const nextState = combinedReducer(state, action);
    if (
      respond.match(action) &&
      state != null &&
      (state.kwyjibo.currentId == null || !isValidRating(action.payload.rating))
    ) {
      return {
        ...nextState,
        pointBalance: state.pointBalance,
        streakStart: state.streakStart,
        streakEnd: state.streakEnd,
      };
    }
    if (respond.match(action) && state != null && isValidRating(action.payload.rating)) {
      const now = Date.now();
      return {
        ...nextState,
        streakStart: state.streakEnd === 0 || Math.abs(now - state.streakEnd) > ACTIVE_WINDOW_MS
          ? now
          : state.streakStart,
        streakEnd: now,
      };
    }
    return nextState;
  };
};
