import type { PrivateFiles } from './types';

export const FORBIDDEN_JSON_KEYS = ['__proto__', 'constructor', 'prototype'];

export const BASE_URL = document.querySelector('base')?.getAttribute('href') ?? '/';
export const DATA_PATH = `${BASE_URL}data/`;

export const K_DELIMS = {
  namespace: ':',
  topic: '#',
};

export const ITEM_TYPES = {
  simple: 'simple',
  flash: 'flash',
  choice: 'choice',
  input: 'input',
  result: 'result',
};
export const DEFAULT_ITEM_TYPE = ITEM_TYPES.simple;

export const DECK_MODES = {
  shuffle: 'shuffle',
  quiz: 'quiz',
  list: 'list',
  table: 'table',
  search: 'search',
  hunt: 'hunt',
  book: 'book',
  game: 'game',
};
export const DEFAULT_DECK_MODE = DECK_MODES.shuffle;

export const EMPTY_PRIVATE_FILES: PrivateFiles = { segments: new Set(), files: new Map() };
