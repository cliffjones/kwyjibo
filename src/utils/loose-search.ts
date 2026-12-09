import { loosenText } from './loosen-text';

// Determines if a given string loosely contains another.
export const looseSearch = (haystack: string, needle: string) => {
  const looseNeedle = loosenText(needle);
  if (!looseNeedle) {
    return false;
  }
  return loosenText(haystack).includes(looseNeedle);
};
