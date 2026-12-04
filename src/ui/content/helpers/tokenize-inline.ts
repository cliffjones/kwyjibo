import { CONTENT_INLINE_STARTERS } from '../constants';
import type { InlineToken } from '../types';
import { matchInlineToken } from './match-inline-token';

export const tokenizeInline = (value: string): InlineToken[] => {
  const tokens: InlineToken[] = [];
  let position = 0;
  let textStart = 0;

  while (position < value.length) {
    const character = value[position];
    if (!CONTENT_INLINE_STARTERS.includes(character)) {
      position++;
      continue;
    }

    const match = matchInlineToken(value, position);
    if (!match) {
      position++;
      continue;
    }

    if (position > textStart) {
      tokens.push({ type: 'text', text: value.slice(textStart, position) });
    }
    tokens.push(match.token);
    position += match.length;
    textStart = position;
  }

  if (textStart < value.length) {
    tokens.push({ type: 'text', text: value.slice(textStart) });
  }
  return tokens;
};
