import { parseJson } from '../../../helpers/parse-json';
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

  const config = parseJson(text.slice(0, suffixPosition + 1));
  if (!isLineConfig(config)) {
    return basicOutput;
  }

  return {
    config: config.order == null ? config : { ...config, order: toOrder(config.order) },
    content: text.slice(suffixPosition + 1).trimStart(),
  };
};
