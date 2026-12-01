import type { LineConfigData } from './types';

export const LINE_CONFIG_KEYS = [
  'left',
  'right',
  'start',
  'end',
  'order',
  'value',
] satisfies (keyof LineConfigData)[] as string[];

export const CONTENT_DELIMS = {
  code: '`',
  em: '*',
  strong: '_',
};

export const CONTENT_LIST_ITEM_PATTERN = /^(?:\r?\n| {2,})?- ([^\r\n]*?)(?=(?: {2,}- )|(?: {2,}(?!-))|\r?\n|$)/;
export const CONTENT_IMAGE_LINK_PATTERN =
  /^\[!\[([^\]\r\n]*)\]\(([^\s)\r\n]+)\)\]\(([^\s)\r\n]+)(?:\s+"([^"\r\n]*)")?\)/;
export const CONTENT_IMAGE_PATTERN = /^!\[([^\]\r\n]*)\]\(([^\s)\r\n]+)\)/;
export const CONTENT_LINK_PATTERN = /^\[([^\]\r\n]*)\]\(([^\s)\r\n]+)(?:\s+"([^"\r\n]*)")?\)/;
