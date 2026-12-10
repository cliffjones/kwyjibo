import { isPlainObject } from '../../../utils/is-plain-object';
import { LINE_CONFIG_KEYS } from '../constants';
import type { LineConfig } from '../types';

export const isLineConfig = (value: unknown): value is LineConfig => {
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
    ((typeof value.order !== 'number' && typeof value.order !== 'string') ||
      (typeof value.order === 'number' && !Number.isFinite(value.order)))
  ) {
    return false;
  }

  if (value.key != null && typeof value.key !== 'string') {
    return false;
  }

  if (value.default != null && typeof value.default !== 'string') {
    return false;
  }

  return true;
};
