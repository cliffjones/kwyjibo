import { ACTIVITY_PATH, HELP_PATH, MOSAIC_PATH } from '../constants';
import { decodeMosaic } from '../features/mosaic/helpers/decode-mosaic';
import type { DeckConfig } from '../types';
import { K_DELIMS } from './constants';
import { getField } from './get-field';
import { getSectionType } from './get-section-path';
import { normalizeDeckPath } from './normalize-deck-path';

export const getPageTitle = (path: string, deckConfig: DeckConfig) => {
  const segments = normalizeDeckPath(path).split('/').filter(Boolean);
  const sectionSegments = segments.filter((segment) => getSectionType(segment));
  const section = sectionSegments[sectionSegments.length - 1];

  if (getSectionType(section ?? '') === HELP_PATH) {
    return `Kwyjibo: ${getField(deckConfig, 'helpHeading')}`;
  }
  if (getSectionType(section ?? '') === ACTIVITY_PATH) {
    return `Kwyjibo: ${getField(deckConfig, 'historyHeading')}`;
  }
  if (getSectionType(section ?? '') === MOSAIC_PATH) {
    const code = section.startsWith(`${MOSAIC_PATH}${K_DELIMS.namespace}`) ? section.slice(2) : '';
    const heading = code && decodeMosaic(code) ? 'sharedMosaicHeading' : 'mosaicHeading';
    return `Kwyjibo: ${getField(deckConfig, heading)}`;
  }

  const title = deckConfig.title?.trim();
  if (title) {
    return `Kwyjibo: ${title}`;
  }
  const fallback = segments
    .filter((segment) => !segment.startsWith(K_DELIMS.namespace) && !getSectionType(segment))
    .join('/');
  return fallback ? `Kwyjibo: ${fallback}` : 'Kwyjibo';
};
