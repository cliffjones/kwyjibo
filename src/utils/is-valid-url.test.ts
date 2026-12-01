import { isValidUrl } from './is-valid-url';

describe('isValidUrl', () => {
  it('accepts absolute HTTPS URLs', () => {
    expect(isValidUrl('https://example.com/cards.k')).toBe(true);
  });

  it.each(['http://example.com', '/cards.k', 'not a url', 'javascript:alert(1)'])(
    'rejects non-HTTPS or malformed URLs',
    (value) => {
      expect(isValidUrl(value)).toBe(false);
    },
  );
});
