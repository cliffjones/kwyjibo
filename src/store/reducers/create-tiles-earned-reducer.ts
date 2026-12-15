import { createReducer } from '@reduxjs/toolkit';
import { respond, setMosaicTile } from '../actions';
import { TILES_PER_ACTION } from '../constants';
import type { ProgressState } from '../types';

export const createTilesEarnedReducer = (initialState: ProgressState['pointBalance']) =>
  createReducer(initialState, (builder) => {
    builder
      .addCase(respond, (state) => state + TILES_PER_ACTION)
      .addCase(setMosaicTile, (state) => (state >= 1 ? state - 1 : state));
  });
