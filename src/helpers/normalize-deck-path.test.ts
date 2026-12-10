import { BASE_URL } from './constants';
import { normalizeDeckPath } from './normalize-deck-path';

describe('normalizeDeckPath', () => {
  it('normalizes deck segments and repeated slashes', () => {
    expect(normalizeDeckPath(' //ES:Fitness//Home ')).toBe('/es:fitness/home');
  });

  it('preserves case-sensitive tokens and mosaic codes', () => {
    expect(normalizeDeckPath('/Deck/:AbC/m:XyZ')).toBe('/deck/:AbC/m:XyZ');
  });

  it('removes the app base, query, fragment, and deck extension from full URLs', () => {
    expect(normalizeDeckPath(`https://example.com${BASE_URL}ES:Grammar.K?mode=table#cards`)).toBe('/es:grammar');
  });
});
