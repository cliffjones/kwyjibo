import { parseJson } from '../../../helpers/parse-json';
import { coerceConfig } from '../../../utils/coerce-config';
import { isPlainObject } from '../../../utils/is-plain-object';
import { toOrder } from '../../../utils/to-order';
import { LineConfig } from '../types';
import { isLineConfig } from './is-line-config';

export const extractLineConfig = (text: string): { config: LineConfig | null; content: string } => {
  const basicOutput = { config: null, content: text };
  if (!text.startsWith('{')) {
    return basicOutput;
  }

  const suffixPosition = text.indexOf('}');
  if (suffixPosition < 1) {
    return basicOutput;
  }

  const parsedConfig = parseJson(text.slice(0, suffixPosition + 1));
  const config = isPlainObject(parsedConfig)
    ? coerceConfig(parsedConfig, {
        strings: ['key', 'default', 'type'],
        numbers: ['order', 'score'],
        booleans: ['left', 'right', 'start', 'end'],
      })
    : parsedConfig;
  if (!isLineConfig(config)) {
    return basicOutput;
  }

  const suffix = text.slice(suffixPosition + 1);
  return {
    config: config.order == null ? config : { ...config, order: toOrder(config.order) },
    content: /^ {2,}# /.test(suffix) ? suffix : suffix.trimStart(),
  };
};
