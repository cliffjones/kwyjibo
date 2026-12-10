import { getCachedDeckOptions } from './get-cached-deck-options';
import { getCachedDecks } from './get-cached-decks';

vi.mock('./get-cached-decks', () => ({
  getCachedDecks: vi.fn(),
}));

describe('getCachedDeckOptions', () => {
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
