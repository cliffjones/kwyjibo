import { parseJson } from './parse-json';
import { isPlainObject } from '../utils/is-plain-object';

type ResponseConfig = {
  order?: number;
  value?: number;
};

export const extractResponseConfig = (text: string): { config: ResponseConfig | null; content: string } => {
  if (!text.startsWith('{')) {
    return { config: null, content: text };
  }

  const suffixPosition = text.indexOf('}');
  if (suffixPosition < 1) {
    return { config: null, content: text };
  }

  const config = parseJson(text.slice(0, suffixPosition + 1));
  if (
    !isPlainObject(config) ||
    Object.keys(config).some((key) => key !== 'order' && key !== 'value') ||
    (config.order != null && (typeof config.order !== 'number' || !Number.isFinite(config.order))) ||
    (config.value != null && typeof config.value !== 'number')
  ) {
    return { config: null, content: text };
  }

  return { config, content: text.slice(suffixPosition + 1).trimStart() };
};
