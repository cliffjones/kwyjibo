import { isValidRating } from './is-valid-rating';

describe('isValidRating', () => {
  it.each([
    [0, false],
    [1, true],
    [3, true],
    [5, true],
    [6, false],
    [NaN, false],
  ])('validates rating %s', (rating, valid) => {
    expect(isValidRating(rating)).toBe(valid);
  });
});
