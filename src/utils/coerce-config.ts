import { toOrder } from './to-order';

export const coerceConfig = (
  config: Record<string, unknown>,
  fields: { strings?: readonly string[]; numbers?: readonly string[]; booleans?: readonly string[] },
): Record<string, unknown> => {
  const result = { ...config };

  for (const key of fields.strings ?? []) {
    if (typeof result[key] === 'number') {
      result[key] = String(result[key]);
    }
  }
  for (const key of fields.numbers ?? []) {
    if (typeof result[key] === 'string') {
      result[key] = toOrder(result[key]);
    }
  }
  for (const key of fields.booleans ?? []) {
    if (Object.hasOwn(result, key)) {
      const value = result[key];
      const text = typeof value === 'string' ? value.trim().toLowerCase() : '';
      result[key] = text === 'false' ? false : text === 'true' ? true : Boolean(value);
    }
  }

  return result;
};
