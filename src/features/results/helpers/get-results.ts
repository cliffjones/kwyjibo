import { formatDuration } from '../../../helpers/format-duration';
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
): string => {
  if (itemCount <= 0) {
    return getField(deckConfig, 'noCardsMessage');
  }

  const duration = formatDuration(endTime - startTime, deckConfig);
  if (deckConfig.binary) {
    return getField(deckConfig, 'binaryResultsMessage', [itemCount, itemCount === 1, duration]);
  }

  const accuracy = getAccuracy(ratingTotal, ratingCount);
  return getField(deckConfig, 'resultsMessage', [itemCount, itemCount === 1, accuracy, duration]);
};
