import { toOrder } from './to-order';

describe('toOrder', () => {
  it('parses numeric values and strings', () => {
    expect(toOrder(2.5)).toBe(2.5);
    expect(toOrder('-3.25 items')).toBe(-3.25);
    expect(toOrder('rank -1,234.5')).toBe(-1234.5);
  });

  it('defaults invalid values to zero', () => {
    expect(toOrder('later')).toBe(0);
    expect(toOrder(undefined)).toBe(0);
    expect(toOrder(Number.POSITIVE_INFINITY)).toBe(0);
  });
});
