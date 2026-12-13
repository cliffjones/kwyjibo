import { ALTERNATION_PATTERN, PLACEHOLDER_PATTERN } from '../../../constants';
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
    return getField(deckConfig, 'binaryResultsMessage')
      .replace(PLACEHOLDER_PATTERN, itemCount.toString())
      .replace(ALTERNATION_PATTERN, itemCount === 1 ? '$1' : '$2')
      .replace(PLACEHOLDER_PATTERN, duration);
  }

  const accuracy = getAccuracy(ratingTotal, ratingCount);
  return getField(deckConfig, 'resultsMessage')
    .replace(PLACEHOLDER_PATTERN, itemCount.toString())
    .replace(ALTERNATION_PATTERN, itemCount === 1 ? '$1' : '$2')
    .replace(PLACEHOLDER_PATTERN, accuracy.toString())
    .replace(PLACEHOLDER_PATTERN, duration);
};
