import { ALTERNATION_PATTERN, PLACEHOLDER_PATTERN } from '../../../constants';
import { formatDuration } from '../../../helpers/format-duration';
import { getField } from '../../../helpers/get-field';
import type { ConfigData } from '../../../types';

const getAccuracy = (total: number, count: number): number => {
  if (count <= 0) {
    return 0;
  }
  return Math.round((total / count / 4) * 100);
};

export const getResults = (
  itemCount: number,
  ratingTotal: number,
  ratingCount: number,
  startTime: number,
  endTime: number,
  configData: ConfigData = {},
): string => {
  if (itemCount <= 0) {
    return getField(configData, 'noCardsMessage');
  }

  const duration = formatDuration(endTime - startTime, configData);
  if (configData.binary) {
    return getField(configData, 'binaryResultsMessage')
      .replace(PLACEHOLDER_PATTERN, itemCount.toString())
      .replace(ALTERNATION_PATTERN, itemCount === 1 ? '$1' : '$2')
      .replace(PLACEHOLDER_PATTERN, duration);
  }

  const accuracy = getAccuracy(ratingTotal, ratingCount);
  return getField(configData, 'resultsMessage')
    .replace(PLACEHOLDER_PATTERN, itemCount.toString())
    .replace(ALTERNATION_PATTERN, itemCount === 1 ? '$1' : '$2')
    .replace(PLACEHOLDER_PATTERN, accuracy.toString())
    .replace(PLACEHOLDER_PATTERN, duration);
};
