import { normalizeText } from './normalize-text';

describe('normalizeText', () => {
  it('normalizes Windows line breaks and preserves other text', () => {
    expect(normalizeText('First\r\nSecond\nThird\rFourth')).toBe('First\nSecond\nThird\rFourth');
  });
});
