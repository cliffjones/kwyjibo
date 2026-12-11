import { getCachedDeckOptions } from './get-cached-deck-options';
import { getCachedDecks } from './get-cached-decks';

vi.mock('./get-cached-decks', () => ({
  getCachedDecks: vi.fn(),
}));

describe('getCachedDeckOptions', () => {
  it('includes the default deck when it is not cached', () => {
    vi.mocked(getCachedDecks).mockReturnValue([{ path: '/alpha', title: 'First deck' }]);

    expect(getCachedDeckOptions()).toEqual([
      { value: '', label: '(Kwyjibo)' },
      { value: 'alpha', label: 'alpha (First deck)' },
    ]);
  });

  it('includes only the default deck when no decks are cached', () => {
    vi.mocked(getCachedDecks).mockReturnValue([]);

    expect(getCachedDeckOptions()).toEqual([{ value: '', label: '(Kwyjibo)' }]);
  });

  it('uses slashless paths with optional titles and puts home first', () => {
    vi.mocked(getCachedDecks).mockReturnValue([
      { path: '/zeta', title: 'Zeta' },
      { path: '/de:grammar' },
      { path: '/' },
      { path: '/missing-title-home' },
      { path: '/es:fitness', title: 'Fitness español' },
      { path: '/alpha', title: 'alpha' },
    ]);

    expect(getCachedDeckOptions()).toEqual([
      { value: '', label: '(Kwyjibo)' },
      { value: 'alpha', label: 'alpha' },
      { value: 'de:grammar', label: 'de:grammar' },
      { value: 'es:fitness', label: 'es:fitness (Fitness español)' },
      { value: 'missing-title-home', label: 'missing-title-home' },
      { value: 'zeta', label: 'zeta' },
    ]);
  });
});
