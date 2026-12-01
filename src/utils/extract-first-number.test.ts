import { extractFirstNumber } from './extract-first-number';

describe('extractFirstNumber', () => {
  it('extracts the first signed or comma-separated number', () => {
    expect(extractFirstNumber('Balance: -1,234.5 and 9')).toBe(-1234.5);
    expect(extractFirstNumber('Value: +.25')).toBe(0.25);
  });

  it('returns NaN when no number exists', () => {
    expect(extractFirstNumber('no numbers')).toBeNaN();
  });
});
