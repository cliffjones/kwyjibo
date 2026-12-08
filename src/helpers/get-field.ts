import { LANG } from '../constants';
import type { DeckConfig } from '../types';

type ConfigLangField = keyof DeckConfig & keyof typeof LANG;

export const getField = (deckConfig: DeckConfig, field: ConfigLangField): string =>
  typeof deckConfig[field] === 'string' ? deckConfig[field] : LANG[field];
