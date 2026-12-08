import { deleteOfflineDecksWithPrefix, readOfflineDecksWithPrefix, writeOfflineDeck } from './offline-deck-cache';
import { loadOfflinePrivateFiles, saveOfflinePrivateFiles } from './offline-private-files';

vi.mock('./offline-deck-cache', () => ({
  deleteOfflineDecksWithPrefix: vi.fn(),
  readOfflineDecksWithPrefix: vi.fn(),
  writeOfflineDeck: vi.fn(),
}));

describe('offline private decks', () => {
  const segments = [{ segment: 'private', files: ['private.k'] }];
  const result = {
    segments: ['private'],
    files: [{ segment: 'private', name: 'private.k', content: 'Secret' }],
  };
  let stored: Map<string, string>;

  beforeEach(() => {
    stored = new Map();
    vi.stubGlobal('caches', {});
    vi.stubGlobal('crypto', {
      subtle: { digest: vi.fn(async (_algorithm: string, value: Uint8Array) => value.slice().buffer) },
    });
    vi.mocked(readOfflineDecksWithPrefix).mockImplementation(async (prefix) =>
      [...stored.entries()].filter(([key]) => key.startsWith(prefix)).map(([, value]) => value));
    vi.mocked(writeOfflineDeck).mockImplementation(async (key, value) => { stored.set(key, value); });
    vi.mocked(deleteOfflineDecksWithPrefix).mockImplementation(async (prefix) => {
      for (const key of stored.keys()) {
        if (key.startsWith(prefix)) {stored.delete(key);}
      }
    });
  });

  afterEach(() => {
    vi.resetAllMocks();
    vi.unstubAllGlobals();
  });

  it('restores matching segments and tokens but not other authorization sets', async () => {
    await saveOfflinePrivateFiles(segments, ['token'], result);
    expect(await loadOfflinePrivateFiles(segments, ['token'])).toEqual(result);
    expect(await loadOfflinePrivateFiles(segments, ['token', 'new-token'])).toEqual(result);
    expect(await loadOfflinePrivateFiles(segments, ['different'])).toEqual({ segments: [], files: [] });
    expect(await loadOfflinePrivateFiles([{ segment: 'other', files: ['other.k'] }], ['token']))
      .toEqual({ segments: [], files: [] });
  });

  it('clears previously cached private content when an online response revokes access', async () => {
    await saveOfflinePrivateFiles(segments, ['token'], result);
    await saveOfflinePrivateFiles(segments, ['token'], { segments: [], files: [] });
    expect(await loadOfflinePrivateFiles(segments, ['token'])).toEqual({ segments: [], files: [] });
  });
});
