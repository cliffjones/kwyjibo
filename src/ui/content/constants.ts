import type { LineConfig } from './types';

export const LINE_CONFIG_KEYS = [
  'left', 'right', 'start', 'end', 'order', 'key', 'default', 'type', 'score',
] satisfies (keyof LineConfig)[] as string[];

export const CONTENT_DELIMS = {
  code: '`',
  em: '*',
  strong: '_',
  escape: '\\',
};

export const CONTENT_FORMAT_DELIMS = [CONTENT_DELIMS.code, CONTENT_DELIMS.em, CONTENT_DELIMS.strong];
export const CONTENT_ESCAPABLE_DELIMS = [...CONTENT_FORMAT_DELIMS, CONTENT_DELIMS.escape, '#', '[', '-', '{', '!'];
export const CONTENT_INLINE_STARTERS = [...CONTENT_FORMAT_DELIMS, CONTENT_DELIMS.escape, '!', '['];

export const CONTENT_LENGTH_FLOOR = 15;
export const CONTENT_LENGTH_CEILING = 150;
export const CONTENT_SIZE_MIN = 1.2;
export const CONTENT_SIZE_MAX = 2.4;

export const CONTENT_LIST_ITEM_PATTERN = /^(?:\n| {2,3})?- ([^\n]*?)(?=(?: {2,3}- )|(?: {2,3}(?!-))|\n|$)/;
export const CONTENT_IMAGE_LINK_PATTERN =
  /^\[!\[([^\]\n]*)\]\(([^\s)\n]+)\)\]\(([^\s)\n]+)(?:\s+"([^"\n]*)")?\)/;
export const CONTENT_IMAGE_PATTERN = /^!\[([^\]\n]*)\]\(([^\s)\n]+)\)/;
export const CONTENT_LINK_PATTERN = /^\[([^\]\n]*)\]\(([^\s)\n]+)(?:\s+"([^"\n]*)")?\)/;
