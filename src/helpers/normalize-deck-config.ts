import type { DeckConfig } from '../types';
import { DECK_MODES, DEFAULT_DECK_MODE } from './constants';

export const normalizeDeckConfig = (deckConfig: DeckConfig): DeckConfig => {
  const mode = Object.values(DECK_MODES).includes(deckConfig.mode ?? '') ? deckConfig.mode : DEFAULT_DECK_MODE;

  return {
    ...deckConfig,
    mode,
    ...(deckConfig.ordered || mode === DECK_MODES.book ? { ordered: true } : {}),
    ...(deckConfig.binary || mode === DECK_MODES.book || mode === DECK_MODES.game ? { binary: true } : {}),
  };
};
