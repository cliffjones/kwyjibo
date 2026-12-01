import { combineReducers, configureStore, createAction, createAsyncThunk, createReducer } from '@reduxjs/toolkit';
import { MAX_MOSAIC_COLOR_OPTIONS, MIN_MOSAIC_COLOR_OPTIONS, MOSAIC_ERASER_COLOR } from '../features/mosaic/constants';
import { getNextId } from '../utils/get-next-id';
import { getTime } from '../utils/get-time';
import { loadItems } from '../helpers/load-items';
import { parseFileData } from '../helpers/parse-file-data';
import { sortItems } from './helpers/sort-items';
import type { ConfigData, TaskData, TaskItem } from '../helpers/types';
import { createInitialState } from './helpers/create-initial-state';
import { getStorageKey } from './helpers/get-storage-key';
import { loadMosaic } from './helpers/load-mosaic';
import { loadPersistedState } from './helpers/load-persisted-state';
import { loadProgress } from './helpers/load-progress';
import { loadTokens } from './helpers/load-tokens';
import { persistState } from './helpers/persist-state';
import { saveMosaic } from './helpers/save-mosaic';
import { saveProgress } from './helpers/save-progress';
import type { AppState, MosaicState, ProgressState } from './types';

const ACTIVE_WINDOW_MS = 48 * 60 * 60 * 1000;
const isValidRating = (rating: number) => rating >= 1 && rating <= 5;

export const selectTopics = createAction<string[]>('kwyjibo/selectTopics');
export const setCustomData = createAction<string>('kwyjibo/setCustomData');
export const setLightMode = createAction<boolean>('kwyjibo/setLightMode');
export const setMosaicColor = createAction<string>('kwyjibo/setMosaicColor');
export const setMosaicTile = createAction<{ tileKey: string; colorOptions: string[] }>('kwyjibo/setMosaicTile');
export const startDeck = createAction<
  | {
      customData: string;
      resolvedCustomData?: string;
      parsedCustomData?: [ConfigData, ...TaskData[]];
    }
  | undefined
>('kwyjibo/startDeck');
export const respond = createAction<{ rating: number; response?: string }>('kwyjibo/respond');
export const reset = createAsyncThunk('kwyjibo/reset', async (path: string) => ({
  items: await loadItems(path, loadTokens()),
  path,
}));

const createMosaicReducer = (initialState: MosaicState) =>
  createReducer(initialState, (builder) => {
    builder
      .addCase(setMosaicColor, (state, action) => {
        if (action.payload === MOSAIC_ERASER_COLOR || state.colorOptions.includes(action.payload)) {
          state.currentColor = action.payload;
        }
      })
      .addCase(setMosaicTile, (state, action) => {
        const colorOptions = action.payload.colorOptions.slice(0, MAX_MOSAIC_COLOR_OPTIONS);
        if (colorOptions.length < MIN_MOSAIC_COLOR_OPTIONS) {
          return;
        }
        if (state.currentColor === MOSAIC_ERASER_COLOR) {
          delete state.tiles[action.payload.tileKey];
        } else {
          state.tiles[action.payload.tileKey] = state.currentColor;
        }
        state.colorOptions = colorOptions;
        if (state.currentColor !== MOSAIC_ERASER_COLOR) {
          state.currentColor = colorOptions[0];
        }
      });
  });

const createTilesEarnedReducer = (initialState: ProgressState['pointBalance']) =>
  createReducer(initialState, (builder) => {
    builder
      .addCase(respond, (state, action) => {
        if (isValidRating(action.payload.rating)) {
          return state + action.payload.rating / 10;
        }
        return state;
      })
      .addCase(setMosaicTile, (state) => (state >= 1 ? state - 1 : state));
  });

// Creates a reducer for the app state, handling various actions triggered by the user.
const createAppReducer = (initialState: AppState) => {
  return createReducer(initialState, (builder) => {
    builder
      .addCase(respond, (state, action) => {
        if (state.currentId == null || !isValidRating(action.payload.rating)) {
          return;
        }

        const currentId = state.currentId;
        const currentIndex = state.remainingIds.indexOf(currentId);
        const { rating, response } = action.payload;
        const currentItem = state.items.find(({ id }) => id === currentId);

        if (currentItem) {
          state.history.push({
            time: getTime(),
            type: currentItem.type,
            topic: currentItem.topic,
            task: currentItem.task,
            ...(response === undefined ? {} : { response }),
            rating,
          });
        }

        if (currentIndex !== -1) {
          if (currentItem) {
            if (rating > 4) {
              // Remove the current task from rotation if the user reports mastery.
              currentItem.rating = 0;
            } else {
              currentItem.rating = rating;
            }
          }
        }

        state.ratingTotal += rating - 1;
        state.ratingCount++;

        const itemIsMastered = rating > 4 && currentIndex !== -1;
        const itemIsLast = currentIndex === state.remainingIds.length - 1;

        if (itemIsMastered) {
          state.remainingIds.splice(currentIndex, 1);
        }

        if (state.remainingIds.length === 0) {
          state.currentId = null;
          return;
        }

        let nextId: number | null = null;

        if (itemIsMastered && !itemIsLast) {
          // Once the current item is removed, continue with the next item, which now has that same index.
          nextId = state.remainingIds[currentIndex] ?? state.remainingIds[0];
        } else {
          nextId = getNextId(state.remainingIds, currentId);
        }

        // If we hit the end of the list, re-sort and start with first or second item.
        if (itemIsLast || nextId == null) {
          state.items = sortItems(state.items);
          state.remainingIds = state.items.filter(({ id }) => state.remainingIds.includes(id)).map(({ id }) => id);
          nextId = state.remainingIds[0];
          if (nextId === currentId && state.remainingIds.length > 1) {
            nextId = state.remainingIds[1];
          }
        }

        state.currentId = nextId;
      })

      .addCase(selectTopics, (state, action) => {
        state.selectedTopics = action.payload;
      })

      .addCase(setCustomData, (state, action) => {
        state.customData = action.payload;
      })

      .addCase(setLightMode, (state, action) => {
        state.lightMode = action.payload;
      })

      .addCase(startDeck, (state, action) => {
        const selectedItems = state.items.filter(({ topic, task }) => state.selectedTopics.includes(topic || task));
        const customDataForStart = action.payload?.customData ?? state.customData;
        const resolvedCustomDataForStart =
          action.payload?.resolvedCustomData ?? (state.resolvedCustomData || customDataForStart);
        const parsedCustomData =
          action.payload?.parsedCustomData ?? parseFileData(resolvedCustomDataForStart || customDataForStart);
        const nextState = createInitialState(
          state.sourcePath,
          state.configData,
          selectedItems,
          customDataForStart,
          state.lightMode,
          false,
          getTime(),
          0,
          0,
          resolvedCustomDataForStart,
          parsedCustomData,
          state.history,
        );

        return nextState;
      })

      .addCase(reset.fulfilled, (state, action) => {
        const [configData, ...items] = action.payload.items;
        const nextState = createInitialState(
          action.payload.path,
          configData,
          items,
          state.customData,
          state.lightMode,
          true,
          0,
          0,
          0,
          state.resolvedCustomData,
          undefined,
          state.history,
        );

        // Keep the user's topic choices when rebuilding the loaded cards.
        nextState.selectedTopics = state.selectedTopics;
        return nextState;
      });
  });
};

// Creates a Redux store for the app, optionally using a set of loaded items and custom data.
export const createAppStore = (
  sourcePath = '/',
  configData: ConfigData = {},
  items: TaskItem[] = [],
  tokens = loadTokens(),
) => {
  const savedState = loadPersistedState(sourcePath);
  const restoredState: AppState | null =
    savedState && getStorageKey(savedState.sourcePath) === getStorageKey(sourcePath)
      ? { ...savedState, sourcePath }
      : null;
  const initialState = restoredState ?? createInitialState(sourcePath, configData, items);
  const initialMosaic = loadMosaic();
  const storedProgress = loadProgress();
  const initialProgress =
    storedProgress.streakEnd > 0 && Math.abs(Date.now() - storedProgress.streakEnd) > ACTIVE_WINDOW_MS
      ? { ...storedProgress, streakStart: 0 }
      : storedProgress;
  const combinedReducer = combineReducers({
    kwyjibo: createAppReducer(initialState),
    tokens: (state: string[] = tokens) => state,
    mosaic: createMosaicReducer(initialMosaic),
    pointBalance: createTilesEarnedReducer(initialProgress.pointBalance),
    streakStart: (state: number = initialProgress.streakStart) => state,
    streakEnd: (state: number = initialProgress.streakEnd) => state,
  });

  const store = configureStore({
    reducer: (state: ReturnType<typeof combinedReducer> | undefined, action: Parameters<typeof combinedReducer>[1]) => {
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
    },
  });

  // Unless the user has a session in progress, reset to avoid stale data.
  if (restoredState && restoredState.currentId == null) {
    void store.dispatch(reset(sourcePath));
  }

  persistState(store.getState().kwyjibo);
  saveMosaic(store.getState().mosaic, store.getState().kwyjibo.configData);
  saveProgress({
    pointBalance: store.getState().pointBalance,
    streakStart: store.getState().streakStart,
    streakEnd: store.getState().streakEnd,
  }, store.getState().kwyjibo.configData);
  let previousMosaic = store.getState().mosaic;
  let previousTilesEarned = store.getState().pointBalance;
  let previousStreakStart = store.getState().streakStart;
  let previousStreakEnd = store.getState().streakEnd;
  store.subscribe(() => {
    persistState(store.getState().kwyjibo);
    const { pointBalance, streakStart, streakEnd } = store.getState();
    if (
      pointBalance !== previousTilesEarned ||
      streakStart !== previousStreakStart ||
      streakEnd !== previousStreakEnd
    ) {
      previousTilesEarned = pointBalance;
      previousStreakStart = streakStart;
      previousStreakEnd = streakEnd;
      saveProgress({ pointBalance, streakStart, streakEnd }, store.getState().kwyjibo.configData);
    }
    const mosaic = store.getState().mosaic;
    if (mosaic !== previousMosaic) {
      previousMosaic = mosaic;
      saveMosaic(mosaic, store.getState().kwyjibo.configData);
    }
  });
  return store;
};

type AppStore = ReturnType<typeof createAppStore>;
export type { AppStore };
export type RootState = ReturnType<AppStore['getState']>;
export type AppDispatch = AppStore['dispatch'];
