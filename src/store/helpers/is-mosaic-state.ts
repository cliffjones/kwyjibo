import { isPlainObject } from '../../utils/is-plain-object';
import {
  MAX_MOSAIC_COLOR_OPTIONS,
  MIN_MOSAIC_COLOR_OPTIONS,
  MOSAIC_ERASER_COLOR,
} from '../../features/mosaic/constants';
import { isColorCode } from '../../utils/is-color-code';
import type { MosaicState } from '../types';

export const isMosaicState = (value: unknown): value is MosaicState => {
  if (!isPlainObject(value)) {
    return false;
  }

  const mosaic = value as Record<string, unknown>;
  if (
    (!isColorCode(mosaic.currentColor) && mosaic.currentColor !== MOSAIC_ERASER_COLOR) ||
    !isPlainObject(mosaic.tiles) ||
    !Array.isArray(mosaic.colorOptions) ||
    mosaic.colorOptions.length < MIN_MOSAIC_COLOR_OPTIONS ||
    mosaic.colorOptions.length > MAX_MOSAIC_COLOR_OPTIONS ||
    !mosaic.colorOptions.every(isColorCode) ||
    (mosaic.currentColor !== MOSAIC_ERASER_COLOR && !mosaic.colorOptions.includes(mosaic.currentColor))
  ) {
    return false;
  }

  return Object.entries(mosaic.tiles).every(([tileKey, color]) => /^\d+,\d+$/.test(tileKey) && isColorCode(color));
};
