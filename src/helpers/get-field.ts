import { LANG } from '../constants';
import type { DeckConfig } from '../types';
import type { ConfigLangField } from './types';

export const getField = (deckConfig: DeckConfig, field: ConfigLangField): string =>
  typeof deckConfig[field] === 'string' ? deckConfig[field] : LANG[field];
