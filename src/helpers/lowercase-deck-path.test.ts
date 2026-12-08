import { lowercaseDeckPath } from './lowercase-deck-path';

describe('lowercaseDeckPath', () => {
  it('lowercases deck segments', () => {
    expect(lowercaseDeckPath('/ES:Fitness/Home')).toBe('/es:fitness/home');
  });

  it('preserves case-sensitive tokens and mosaic codes', () => {
    expect(lowercaseDeckPath('/Deck/:AbC/m:XyZ')).toBe('/deck/:AbC/m:XyZ');
  });
});
