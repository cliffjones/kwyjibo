import type { DeckConfig } from '../types';
import { isPlainObject } from '../utils/is-plain-object';

export const isDeckConfig = (value: unknown): value is DeckConfig => {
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
