import { isColorCode } from './is-color-code';

describe('isColorCode', () => {
  it('accepts six-digit hexadecimal colors regardless of case', () => {
    expect(isColorCode('#aB12ef')).toBe(true);
  });

  it.each(['#abc', '#12345678', '#12345g', '123456', null])('rejects invalid colors', (value) => {
    expect(isColorCode(value)).toBe(false);
  });
});
