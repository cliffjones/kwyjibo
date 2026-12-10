import { parseJson } from './parse-json';
import { coerceConfig } from '../utils/coerce-config';
import { isPlainObject } from '../utils/is-plain-object';
import { toOrder } from '../utils/to-order';

type ResponseConfig = {
  order?: number;
  value?: number;
  link?: string;
};

export const extractResponseConfig = (text: string): { config: ResponseConfig | null; content: string } => {
  if (!text.startsWith('{')) {
    return { config: null, content: text };
  }

  const suffixPosition = text.indexOf('}');
  if (suffixPosition < 1) {
    return { config: null, content: text };
  }

  const parsedConfig = parseJson(text.slice(0, suffixPosition + 1));
  const config = isPlainObject(parsedConfig)
    ? coerceConfig(parsedConfig, { strings: ['link'], numbers: ['order', 'value'] })
    : parsedConfig;
  if (
    !isPlainObject(config) ||
    Object.keys(config).some((key) => key !== 'order' && key !== 'value' && key !== 'link') ||
    (config.order != null && typeof config.order !== 'number' && typeof config.order !== 'string') ||
    (config.value != null && typeof config.value !== 'number') ||
    (config.link != null && typeof config.link !== 'string')
  ) {
    return { config: null, content: text };
  }

  return {
    config: config.order == null ? config as ResponseConfig : { ...config, order: toOrder(config.order) } as ResponseConfig,
    content: text.slice(suffixPosition + 1).trimStart(),
  };
};
