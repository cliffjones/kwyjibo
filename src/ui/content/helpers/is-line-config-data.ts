import { isPlainObject } from '../../../utils/is-plain-object';
import { LINE_CONFIG_KEYS } from '../constants';
import type { LineConfigData } from '../types';

export const isLineConfigData = (value: unknown): value is LineConfigData => {
  if (!isPlainObject(value)) {
    return false;
  }

  for (const key of Object.keys(value)) {
    if (!LINE_CONFIG_KEYS.includes(key)) {
      return false;
    }
  }

  if (
    value.order != null &&
    (
      (typeof value.order !== 'number' && typeof value.order !== 'string') ||
      (typeof value.order === 'number' && !Number.isFinite(value.order))
    )
  ) {
    return false;
  }

  return true;
};
