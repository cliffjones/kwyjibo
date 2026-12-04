import { CONTENT_INLINE_STARTERS, CONTENT_LIST_ITEM_PATTERN } from '../constants';
import type { ContentToken } from '../types';
import { matchInlineToken } from './match-inline-token';

export const tokenizeContent = (value: string): ContentToken[] => {
  const tokens: ContentToken[] = [];
  let position = 0;
  let textStart = 0;

  while (position < value.length) {
    const character = value[position];
    if (character === '#') {
      const spaces = / *$/.exec(value.slice(0, position))?.[0].length ?? 0;
      const secondary = value[position + 1] === '#' && value[position + 2] === ' ';
      if ((position === 0 || spaces >= 2) && (value[position + 1] === ' ' || secondary)) {
        const textEnd = Math.max(textStart, position - spaces);
        if (textEnd > textStart) {
          tokens.push({ type: 'text', text: value.slice(textStart, textEnd) });
        }
        if (spaces === 3 && position - spaces >= textStart) {
          tokens.push({ type: 'text', text: '   ' });
        }

        const headingStart = position + (secondary ? 3 : 2);
        const separator = / {2,}/.exec(value.slice(headingStart));
        const headingEnd = separator ? headingStart + separator.index : value.length;
        tokens.push({
          type: 'heading',
          level: secondary ? 4 : 3,
          text: value.slice(headingStart, headingEnd),
        });
        position = headingEnd;
        if (separator) {
          if (separator[0].length === 3) {
            tokens.push({ type: 'text', text: '   ' });
          }
          position += separator[0].length;
        }
        textStart = position;
        continue;
      }
    }

    // Keep block markers inside inline markup from being interpreted as content structure.
    const inlineMatch = CONTENT_INLINE_STARTERS.includes(character) ? matchInlineToken(value, position) : null;
    if (inlineMatch) {
      position += inlineMatch.length;
      continue;
    }

    if (character !== '-' && character !== '\r' && character !== '\n' && character !== ' ') {
      position++;
      continue;
    }

    const listItemMatch = CONTENT_LIST_ITEM_PATTERN.exec(value.slice(position));
    if (listItemMatch?.[1]) {
      const textEnd = position + (listItemMatch[0].startsWith('   - ') ? 3 : 0);
      if (textEnd > textStart) {
        tokens.push({ type: 'text', text: value.slice(textStart, textEnd) });
      }
      tokens.push({ type: 'list-item', text: listItemMatch[1].trim() });
      position += listItemMatch[0].length;
      textStart = position;
    } else {
      position++;
    }
  }

  if (textStart < value.length) {
    tokens.push({ type: 'text', text: value.slice(textStart) });
  }
  return tokens;
};
