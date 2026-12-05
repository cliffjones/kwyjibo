import { configureStore } from '@reduxjs/toolkit';
import type { ConfigData, TaskItem } from '../types';
import { reset } from './actions';
import { ACTIVE_WINDOW_MS } from './constants';
import { createInitialState } from './helpers/create-initial-state';
import { createResetState } from './helpers/create-reset-state';
import { getStorageKey } from './helpers/get-storage-key';
import { loadMosaic } from './helpers/load-mosaic';
import { loadLightMode } from './helpers/load-light-mode';
import { loadPersistedState } from './helpers/load-persisted-state';
import { loadProgress } from './helpers/load-progress';
import { loadTokens } from './helpers/load-tokens';
import { normalizeConfigData } from '../helpers/normalize-config-data';
import { persistState } from './helpers/persist-state';
import { saveMosaic } from './helpers/save-mosaic';
import { saveLightMode } from './helpers/save-light-mode';
import { saveProgress } from './helpers/save-progress';
import { createRootReducer } from './reducers/create-root-reducer';
import type { AppState } from './types';

export {
  reset,
  respond,
  selectTopics,
  setCustomData,
  setLightMode,
  setScrollPosition,
  setMosaicColor,
  setMosaicTile,
  startDeck,
} from './actions';

// Creates a Redux store for the app, optionally using a set of loaded items and custom data.
export const createAppStore = (
  sourcePath = '/',
  configData?: ConfigData,
  items?: TaskItem[],
  tokens = loadTokens(),
) => {
  const savedState = loadPersistedState(sourcePath);
  // @todo Remove route-scoped lightMode migration once legacy saved states are no longer supported.
  let legacyLightMode: unknown;
  let restoredState: AppState | null = null;
  if (savedState && getStorageKey(savedState.sourcePath) === getStorageKey(sourcePath)) {
    const { lightMode, ...savedAppState } = savedState;
    legacyLightMode = lightMode;
    restoredState = {
      ...savedAppState,
      sourcePath,
      configData: normalizeConfigData(savedAppState.configData),
    };
  }
  const globalLightMode = loadLightMode();
  const initialLightMode = globalLightMode ?? (typeof legacyLightMode === 'boolean' ? legacyLightMode : false);
  const loadedData: [ConfigData, ...TaskItem[]] | null =
    configData !== undefined && items !== undefined ? [configData, ...items] : null;
  const initialState = restoredState && restoredState.currentId == null && loadedData
    ? createResetState(restoredState, sourcePath, loadedData)
    : restoredState ?? createInitialState(sourcePath, configData, items);
  const initialMosaic = loadMosaic();
  const storedProgress = loadProgress();
  const initialProgress =
    storedProgress.streakEnd > 0 && Math.abs(Date.now() - storedProgress.streakEnd) > ACTIVE_WINDOW_MS
      ? { ...storedProgress, streakStart: 0 }
      : storedProgress;

  const store = configureStore({
    reducer: createRootReducer(initialState, initialMosaic, initialProgress, tokens, initialLightMode),
  });

  // Reload inactive sessions only when the caller did not already provide fresh data.
  if (restoredState && restoredState.currentId == null && !loadedData) {
    void store.dispatch(reset(sourcePath));
  }

  // @todo Remove this fallback once route-scoped lightMode migration is no longer needed.
  let pendingLegacyMigration = globalLightMode === undefined && typeof legacyLightMode === 'boolean';
  if (saveLightMode(initialLightMode, initialState.configData)) {
    pendingLegacyMigration = false;
  }
  const persistAppState = () => {
    const state = store.getState();
    const persistedState = pendingLegacyMigration ? { ...state.kwyjibo, lightMode: state.lightMode } : state.kwyjibo;
    persistState(persistedState);
  };
  persistAppState();
  saveMosaic(store.getState().mosaic, store.getState().kwyjibo.configData);
  saveProgress({
    pointBalance: store.getState().pointBalance,
    streakStart: store.getState().streakStart,
    streakEnd: store.getState().streakEnd,
  }, store.getState().kwyjibo.configData);
  let previousMosaic = store.getState().mosaic;
  let previousLightMode = store.getState().lightMode;
  let previousTilesEarned = store.getState().pointBalance;
  let previousStreakStart = store.getState().streakStart;
  let previousStreakEnd = store.getState().streakEnd;
  store.subscribe(() => {
    const lightMode = store.getState().lightMode;
    if (lightMode !== previousLightMode || pendingLegacyMigration) {
      previousLightMode = lightMode;
      if (saveLightMode(lightMode, store.getState().kwyjibo.configData)) {
        pendingLegacyMigration = false;
      }
    }
    persistAppState();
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
