import { faceNumberToName } from './face-number-to-name';

describe('faceNumberToName', () => {
  it.each([
    [-1, 'no'],
    [1, 'no'],
    [2.9, 'negative'],
    [3, 'neutral'],
    [4, 'positive'],
    [5, 'yes'],
    [8, 'yes'],
  ])('maps rating %s to %s', (rating, name) => {
    expect(faceNumberToName(rating)).toBe(name);
  });
});
