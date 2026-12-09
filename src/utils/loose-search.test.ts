import { looseSearch } from './loose-search';

describe('looseSearch', () => {
  it('matches substrings regardless of case, punctuation, whitespace, and accents', () => {
    expect(looseSearch('The Café-menu!', 'cafe menu')).toBe(true);
  });

  it('does not match text that is absent after normalization', () => {
    expect(looseSearch('The Café-menu!', 'bistro')).toBe(false);
  });

  it('does not match an empty search or one containing only ignored characters', () => {
    expect(looseSearch('Anything', '')).toBe(false);
    expect(looseSearch('Anything', ' -- ')).toBe(false);
  });
});
