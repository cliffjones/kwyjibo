import JSON5 from 'json5';
import { LANG } from '../constants';
import { showAlert } from '../ui/message/helpers/show-alert';
import { FORBIDDEN_JSON_KEYS } from './constants';
import type { JsonContext } from './types';
import { normalizeText } from '../utils/normalize-text';

const isLiteral = (text: string) =>
  /^(?:true|false|null|[+-]?(?:Infinity|NaN|0[xX][\da-fA-F]+|(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?))$/.test(text);

const normalizeBareValues = (text: string): string => {
  text = normalizeText(text);
  const stack: JsonContext[] = [{ kind: 'root', expecting: 'value' }];
  let result = '';
  let index = 0;

  while (index < text.length) {
    const context = stack[stack.length - 1];
    const char = text[index];

    if (/\s/.test(char)) {
      result += char;
      index++;
      continue;
    }

    if (char === '/' && (text[index + 1] === '/' || text[index + 1] === '*')) {
      const end = text[index + 1] === '/' ? text.indexOf('\n', index + 2) : text.indexOf('*/', index + 2);
      const next = end === -1 ? text.length : end + (text[index + 1] === '*' ? 2 : 0);
      result += text.slice(index, next);
      index = next;
      continue;
    }

    if (char === '}' || char === ']') {
      result += char;
      index++;
      if (stack.length > 1) {
        stack.pop();
      }
      continue;
    }

    if (char === ',') {
      result += char;
      index++;
      context.expecting = context.kind === 'object' ? 'key' : 'value';
      continue;
    }

    if (context.expecting === 'colon' && char === ':') {
      result += char;
      index++;
      context.expecting = 'value';
      continue;
    }

    if ((context.expecting === 'key' || context.expecting === 'value') && (char === '"' || char === "'")) {
      const start = index++;
      while (index < text.length) {
        if (text[index] === '\\') {
          index += 2;
        } else if (text[index++] === char) {
          break;
        }
      }
      result += text.slice(start, index);
      context.expecting = context.expecting === 'key' ? 'colon' : 'after';
      continue;
    }

    if (context.expecting === 'key') {
      const key = /^(?:\\u[\da-fA-F]{4}|[$_\p{ID_Start}])(?:\\u[\da-fA-F]{4}|[$\u200c\u200d\p{ID_Continue}-])*/u.exec(
        text.slice(index),
      )?.[0];
      if (key) {
        result += key;
        index += key.length;
        let next = index;
        while (next < text.length) {
          if (/\s/.test(text[next])) {
            next++;
          } else if (text[next] === '/' && (text[next + 1] === '/' || text[next + 1] === '*')) {
            const end = text[next + 1] === '/' ? text.indexOf('\n', next + 2) : text.indexOf('*/', next + 2);
            next = end === -1 ? text.length : end + (text[next + 1] === '*' ? 2 : 0);
          } else {
            break;
          }
        }
        if (text[next] === ',' || text[next] === '}') {
          result += ': true';
          context.expecting = 'after';
        } else {
          context.expecting = 'colon';
        }
        continue;
      }
    }

    if (context.expecting === 'value') {
      if (char === '{' || char === '[') {
        result += char;
        index++;
        context.expecting = 'after';
        stack.push({ kind: char === '{' ? 'object' : 'array', expecting: char === '{' ? 'key' : 'value' });
        continue;
      }

      const start = index;
      while (index < text.length && !',{}[]'.includes(text[index])) {
        if (
          text[index] === '/' &&
          (text[index + 1] === '/' || text[index + 1] === '*') &&
          isLiteral(text.slice(start, index).trim())
        ) {
          break;
        }
        index++;
      }
      const value = text.slice(start, index).trim();
      result += isLiteral(value) ? value : JSON.stringify(value);
      context.expecting = 'after';
      continue;
    }

    result += char;
    index++;
  }

  return result;
};

// Securely parses potentially user-supplied JSON using more flexible syntax.
export const parseJson = (text: string): unknown => {
  if (!text) {
    return null;
  }

  try {
    return JSON5.parse(normalizeBareValues(text), (key, value) => {
      if (FORBIDDEN_JSON_KEYS.includes(key)) {
        showAlert(LANG.forbiddenJsonKeyMessage);
        return;
      }
      return value;
    });
  } catch (error) {
    showAlert(`${LANG.unableToParseJsonMessage}   ${error}`);
  }

  return null;
};
