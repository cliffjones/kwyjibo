export const toOrder = (value: unknown): number => {
  const order = typeof value === 'number' ? value : typeof value === 'string' ? Number.parseFloat(value) : 0;
  return Number.isFinite(order) ? order : 0;
};
