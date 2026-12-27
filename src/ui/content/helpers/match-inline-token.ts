import {
  CONTENT_DELIMS,
  CONTENT_ESCAPABLE_DELIMS,
  CONTENT_FORMAT_DELIMS,
  CONTENT_IMAGE_LINK_PATTERN,
  CONTENT_IMAGE_PATTERN,
  CONTENT_LINK_PATTERN,
} from '../constants';
import { isSafeUrl } from './is-safe-url';
import type { InlineMatch } from '../types';

const unescapeText = (value: string): string => {
  let result = '';
  for (let index = 0; index < value.length; index++) {
    if (
      value[index] === CONTENT_DELIMS.escape &&
      CONTENT_ESCAPABLE_DELIMS.includes(value[index + 1])
    ) {
      index++;
    }
    result += value[index];
  }
  return result;
};

const isEscaped = (value: string, position: number): boolean => {
  let escapeCount = 0;
  for (let index = position - 1; index >= 0 && value[index] === CONTENT_DELIMS.escape; index--) {
    escapeCount++;
  }
  return escapeCount % 2 === 1;
};

export const matchInlineToken = (value: string, position: number): InlineMatch | null => {
  if (
    value[position] === CONTENT_DELIMS.escape &&
    CONTENT_ESCAPABLE_DELIMS.includes(value[position + 1])
  ) {
    return { token: { type: 'text', text: value[position + 1] }, length: 2 };
  }

  const remainingText = value.slice(position);
  const imageLinkMatch = CONTENT_IMAGE_LINK_PATTERN.exec(remainingText);
  if (imageLinkMatch) {
    const [, imageText, imageUrl, url, title] = imageLinkMatch;
    if (isSafeUrl(imageUrl) && isSafeUrl(url, true)) {
      return {
        token: {
          type: 'link',
          text: '',
          url: url.trim(),
          ...(title ? { title: unescapeText(title) } : {}),
          image: { text: unescapeText(imageText), url: imageUrl.trim() },
        },
        length: imageLinkMatch[0].length,
      };
    }
  }

  const imageMatch = CONTENT_IMAGE_PATTERN.exec(remainingText);
  if (imageMatch) {
    const [, label, url] = imageMatch;
    if (isSafeUrl(url)) {
      return {
        token: { type: 'image', text: unescapeText(label), url: url.trim() },
        length: imageMatch[0].length,
      };
    }
  }

  const linkMatch = CONTENT_LINK_PATTERN.exec(remainingText);
  if (linkMatch) {
    const [, label, url, title] = linkMatch;
    if (isSafeUrl(url, true)) {
      return {
        token: {
          type: 'link',
          text: label,
          url: url.trim(),
          ...(title ? { title: unescapeText(title) } : {}),
        },
        length: linkMatch[0].length,
      };
    }
  }

  const delimiter = value[position];
  if (
    !CONTENT_FORMAT_DELIMS.includes(delimiter) ||
    value[position + 1] === delimiter ||
    (value[position - 1] === delimiter && !isEscaped(value, position - 1))
  ) {
    return null;
  }

  const delimiters = [{ character: delimiter, position }];
  let closingPosition = position + 1;
  while (closingPosition < value.length && delimiters.length) {
    const character = value[closingPosition];
    const current = delimiters[delimiters.length - 1];
    if (
      character === CONTENT_DELIMS.escape &&
      (current.character === CONTENT_DELIMS.code
        ? [CONTENT_DELIMS.escape, CONTENT_DELIMS.code].includes(value[closingPosition + 1])
        : CONTENT_ESCAPABLE_DELIMS.includes(value[closingPosition + 1]))
    ) {
      closingPosition += 2;
      continue;
    }
    if (CONTENT_FORMAT_DELIMS.includes(character) && value[closingPosition + 1] === character) {
      do {
        closingPosition++;
      } while (value[closingPosition] === character);
      continue;
    }
    if (character === current.character) {
      if (closingPosition === current.position + 1) {
        return null;
      }
      delimiters.pop();
    } else if (current.character !== CONTENT_DELIMS.code && CONTENT_FORMAT_DELIMS.includes(character)) {
      delimiters.push({ character, position: closingPosition });
    } else if (current.character !== CONTENT_DELIMS.code && (character === '!' || character === '[')) {
      const nested = matchInlineToken(value, closingPosition);
      if (nested) {
        closingPosition += nested.length;
        continue;
      }
    }
    closingPosition++;
  }

  // Unmatched or crossing delimiters remain plain text.
  if (delimiters.length) {
    return null;
  }

  return {
    token: {
      type: delimiter === CONTENT_DELIMS.code ? 'code' : delimiter === CONTENT_DELIMS.em ? 'em' : 'strong',
      text: delimiter === CONTENT_DELIMS.code
        ? value.slice(position + 1, closingPosition - 1).replaceAll(`${CONTENT_DELIMS.escape}${delimiter}`, delimiter)
        : value.slice(position + 1, closingPosition - 1),
    },
    length: closingPosition - position,
  };
};
