import { extractFirstNumber } from './extract-first-number';

export const toOrder = (value: unknown): number => {
  const order = typeof value === 'number' ? value : typeof value === 'string' ? extractFirstNumber(value) : 0;
  return Number.isFinite(order) ? order : 0;
};
