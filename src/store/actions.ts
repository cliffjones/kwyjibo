import { createAction, createAsyncThunk } from '@reduxjs/toolkit';
import { loadItems } from '../helpers/load-items';
import type { DeckConfig, TaskData } from '../types';
import { loadTokens } from './helpers/load-tokens';

export const selectTopics = createAction<string[]>('kwyjibo/selectTopics');
export const setCustomData = createAction<string>('kwyjibo/setCustomData');
export const setLightMode = createAction<boolean>('kwyjibo/setLightMode');
export const setScrollPosition = createAction<{ path: string; percentage: number }>('kwyjibo/setScrollPosition');
export const setMosaicColor = createAction<string>('kwyjibo/setMosaicColor');
export const setMosaicTile = createAction<{ tileKey: string; colorOptions: string[] }>('kwyjibo/setMosaicTile');
export const startDeck = createAction<
  | {
      customData: string;
      resolvedCustomData?: string;
      parsedCustomData?: [DeckConfig, ...TaskData[]];
    }
  | undefined
>('kwyjibo/startDeck');
export const respond = createAction<{ rating: number; response?: string; link?: string; itemId?: number }>(
  'kwyjibo/respond',
);
export const reset = createAsyncThunk('kwyjibo/reset', async (path: string) => ({
  items: await loadItems(path, loadTokens()),
  path,
}));
