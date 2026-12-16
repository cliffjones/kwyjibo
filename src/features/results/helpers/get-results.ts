import { formatDuration } from '../../../helpers/format-duration';
import { CHARS_PER_PAGE } from '../../../constants';
import { DECK_MODES } from '../../../helpers/constants';
import { getField } from '../../../helpers/get-field';
import type { DeckConfig } from '../../../types';
import { getAccuracy } from './get-accuracy';

export const getResults = (
  itemCount: number,
  ratingTotal: number,
  ratingCount: number,
  startTime: number,
  endTime: number,
  deckConfig: DeckConfig = {},
  completedCharCount = 0,
): string => {
  if (itemCount <= 0) {
    return getField(deckConfig, 'noCardsMessage');
  }

  const duration = formatDuration(endTime - startTime, deckConfig);
  if (deckConfig.mode === DECK_MODES.book || deckConfig.mode === DECK_MODES.game) {
    const pageCount = Math.ceil(completedCharCount / CHARS_PER_PAGE);
    return getField(deckConfig, 'bookResultsMessage', [pageCount, pageCount === 1, duration]);
  }
  if (deckConfig.binary) {
    return getField(deckConfig, 'binaryResultsMessage', [itemCount, itemCount === 1, duration]);
  }

  const accuracy = getAccuracy(ratingTotal, ratingCount);
  return getField(deckConfig, 'resultsMessage', [itemCount, itemCount === 1, accuracy, duration]);
};
