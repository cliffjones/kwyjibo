import { K_DELIMS } from './constants';
import { getSectionType } from './get-section-path';

// Deck files are always lowercase, but tokens and mosaic codes are case-sensitive.
export const lowercaseDeckPath = (path: string) =>
  path
    .split('/')
    .map((segment) => (segment.startsWith(K_DELIMS.namespace) || getSectionType(segment) ? segment : segment.toLowerCase()))
    .join('/');
