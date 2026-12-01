import { createReducer } from '@reduxjs/toolkit';
import { MAX_MOSAIC_COLOR_OPTIONS, MIN_MOSAIC_COLOR_OPTIONS, MOSAIC_ERASER_COLOR } from '../../features/mosaic/constants';
import { setMosaicColor, setMosaicTile } from '../actions';
import type { MosaicState } from '../types';

export const createMosaicReducer = (initialState: MosaicState) =>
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
