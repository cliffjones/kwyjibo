import { isPlainObject } from '../utils/is-plain-object';
import type { ConfigData } from '../types';

export const isConfigData = (value: unknown): value is ConfigData => {
  if (!isPlainObject(value)) {
    return false;
  }

  for (const key of Object.keys(value)) {
    if (typeof key !== 'string' && typeof key !== 'number' && typeof key !== 'boolean') {
      return false;
    }
  }

  return true;
};
