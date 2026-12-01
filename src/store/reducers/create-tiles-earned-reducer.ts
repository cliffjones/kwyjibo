import { createReducer } from '@reduxjs/toolkit';
import { respond, setMosaicTile } from '../actions';
import { isValidRating } from '../helpers/is-valid-rating';
import type { ProgressState } from '../types';

export const createTilesEarnedReducer = (initialState: ProgressState['pointBalance']) =>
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
