import { ALTERNATION_PATTERN, LANG, PLACEHOLDER_PATTERN } from '../constants';
import type { DeckConfig } from '../types';
import type { ConfigLangField } from './types';

export const getField = (
  deckConfig: DeckConfig,
  field: ConfigLangField,
  replacements: readonly (string | number | boolean)[] = [],
): string => {
  let value = typeof deckConfig[field] === 'string' ? deckConfig[field] : LANG[field];
  replacements.forEach((replacement) => {
    value =
      typeof replacement === 'boolean'
        ? value.replace(ALTERNATION_PATTERN, replacement ? '$1' : '$2')
        : value.replace(PLACEHOLDER_PATTERN, String(replacement));
  });
  return value;
};
