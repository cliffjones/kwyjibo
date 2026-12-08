import { loadCachedDeckText } from './load-cached-deck-text';
import { deleteOfflineDeck, readOfflineDeck, writeOfflineDeck } from './offline-deck-cache';

vi.mock('./offline-deck-cache', () => ({
  deleteOfflineDeck: vi.fn(),
  readOfflineDeck: vi.fn(),
  writeOfflineDeck: vi.fn(),
}));

describe('loadCachedDeckText', () => {
  const url = 'https://example.com/deck.k';

  afterEach(() => {
    vi.resetAllMocks();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('stores successful deck text for offline use', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('A deck')));
    await expect(loadCachedDeckText(url)).resolves.toEqual({ status: 200, text: 'A deck' });
    expect(writeOfflineDeck).toHaveBeenCalledWith(url, 'A deck');
  });

  it('uses a cached deck or treats it as missing when a network request fails', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    vi.mocked(readOfflineDeck).mockResolvedValueOnce('Cached').mockResolvedValueOnce(null);

    await expect(loadCachedDeckText(url)).resolves.toEqual({ status: 200, text: 'Cached' });
    await expect(loadCachedDeckText(url)).resolves.toEqual({ status: 204, text: null });
  });

  it('uses the cached deck if the response body fails while downloading', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true, status: 200, text: vi.fn().mockRejectedValue(new Error('connection lost')),
    }));
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    vi.mocked(readOfflineDeck).mockResolvedValue('Cached');
    await expect(loadCachedDeckText(url)).resolves.toEqual({ status: 200, text: 'Cached' });
  });

  it.each([204, 403, 404, 410])('invalidates cached text after an authoritative %s response', async (status) => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, { status })));
    await expect(loadCachedDeckText(url)).resolves.toEqual({ status, text: null });
    expect(deleteOfflineDeck).toHaveBeenCalledWith(url);
  });

  it('does not cache HTML fallback pages or responses marked no-store', async () => {
    vi.stubGlobal('fetch', vi.fn()
      .mockResolvedValueOnce(new Response('<html>fallback</html>'))
      .mockResolvedValueOnce(new Response('not cacheable', { headers: { 'cache-control': 'no-store' } })));

    expect((await loadCachedDeckText(url)).text).toBeNull();
    expect((await loadCachedDeckText(url)).text).toBe('not cacheable');
    expect(deleteOfflineDeck).toHaveBeenCalledTimes(2);
    expect(writeOfflineDeck).not.toHaveBeenCalled();
  });
});
