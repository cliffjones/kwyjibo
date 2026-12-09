import { showAlert } from '../ui/message/helpers/show-alert';
import { ITEM_TYPES } from './constants';
import { loadItems } from './load-items';

vi.mock('../ui/message/helpers/show-alert', () => ({
  showAlert: vi.fn(),
}));

const createResponse = (body: string, status = 200, contentType = 'text/plain') =>
  ({
    ok: status >= 200 && status < 300,
    status,
    headers: new Headers({ 'content-type': contentType }),
    text: async () => body,
    json: async () => JSON.parse(body),
  }) as Response;

const originalFetch = globalThis.fetch;

describe('loadItems', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.mocked(showAlert).mockClear();
    globalThis.fetch = originalFetch;
  });

  it('loads the global index before the root home file', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockImplementation(async (input) => {
      if (String(input) === '/data/index.k') {
        return createResponse('{ heading: "Global", intro: "Global" }');
      }
      if (String(input) === '/data/home.k') {
        return createResponse('{ intro: "Home" }');
      }
      return createResponse('', 404);
    });
    vi.stubGlobal('fetch', fetchMock);

    await expect(loadItems('/')).resolves.toEqual([{ heading: 'Global', intro: 'Home' }]);
    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual(['/data/index.k', '/data/home.k']);
  });

  it('loads the namespace index before a specified namespaced file', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockImplementation(async (input) => {
      if (String(input) === '/data/index.k') {
        return createResponse('{ heading: "Global" }');
      }
      if (String(input) === '/data/es/index.k') {
        return createResponse('{ heading: "Spanish" }');
      }
      if (String(input) === '/data/es/help.k') {
        return createResponse('{ intro: "Help" }');
      }
      return createResponse('', 404);
    });
    vi.stubGlobal('fetch', fetchMock);

    await expect(loadItems('/es:help')).resolves.toEqual([{ heading: 'Spanish', intro: 'Help' }]);
    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual(['/data/index.k', '/data/es/index.k', '/data/es/help.k']);
  });

  it('loads the namespace home when no specific file is requested', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockImplementation(async (input) => {
      if (String(input) === '/data/es/index.k') {
        return createResponse('{ heading: "Spanish" }');
      }
      if (String(input) === '/data/es/home.k') {
        return createResponse('{ intro: "Home" }');
      }
      return createResponse('', 404);
    });
    vi.stubGlobal('fetch', fetchMock);

    await expect(loadItems('/es')).resolves.toEqual([{ heading: 'Spanish', intro: 'Home' }]);
    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([
      '/data/index.k',
      '/data/es.k',
      '/data/es/index.k',
      '/data/es/home.k',
    ]);
  });

  it('omits namespace home when another file in the namespace is explicitly requested', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(createResponse('', 404));
    vi.stubGlobal('fetch', fetchMock);

    await loadItems('/es/es:help');
    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([
      '/data/index.k',
      '/data/es.k',
      '/data/es/index.k',
      '/data/es/help.k',
    ]);
  });

  it('does not suppress namespace home for an invalid explicit filename', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(createResponse('', 404));
    vi.stubGlobal('fetch', fetchMock);

    await loadItems('/es/es:%2e%2e');
    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([
      '/data/index.k',
      '/data/es.k',
      '/data/es/index.k',
      '/data/es/home.k',
    ]);
  });

  it('recognizes an encoded root home route', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(createResponse('', 404));
    vi.stubGlobal('fetch', fetchMock);

    await loadItems('/%68ome');
    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual(['/data/index.k', '/data/home.k']);
  });

  it('does not let a matched private segment suppress the public global index', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockImplementation(async (input) => {
      if (String(input) === '/private.php') {
        return createResponse(
          JSON.stringify({
            segments: ['es:help'],
            files: [{ segment: 'es:help', name: 'es/help.k', content: '{ intro: "Private" }' }],
          }),
          200,
          'application/json',
        );
      }
      if (String(input) === '/data/index.k') {
        return createResponse('{ heading: "Global" }');
      }
      return createResponse('', 404);
    });
    vi.stubGlobal('fetch', fetchMock);

    await expect(loadItems('/es:help', ['token'])).resolves.toEqual([{ heading: 'Global', intro: 'Private' }]);
  });

  it('loads a deck file for each matching route segment without requesting a manifest', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockImplementation(async (input) => {
      if (String(input) === '/data/science.k') {
        return createResponse('# Science\n\nWhat is a cell?\nA basic unit of life.');
      }
      if (String(input) === '/data/dev.k') {
        return createResponse('# Dev\n\nWhat is JSX?\nA syntax extension.');
      }
      return createResponse('', 404);
    });
    vi.stubGlobal('fetch', fetchMock);

    const [, ...items] = await loadItems('/science/dev');

    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([
      '/data/index.k',
      '/data/science.k',
      '/data/science/index.k',
      '/data/science/home.k',
      '/data/dev.k',
      '/data/dev/index.k',
      '/data/dev/home.k',
    ]);
    expect(items.map(({ topic, task }) => ({ topic, task }))).toEqual([
      { topic: 'Science', task: 'What is a cell?' },
      { topic: 'Dev', task: 'What is JSX?' },
    ]);
  });

  it('loads namespace files for each route segment', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(createResponse('', 404));
    vi.stubGlobal('fetch', fetchMock);

    await loadItems('/science/dev:math/missing');

    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([
      '/data/index.k',
      '/data/science.k',
      '/data/science/index.k',
      '/data/science/home.k',
      '/data/dev/index.k',
      '/data/dev/math.k',
      '/data/missing.k',
      '/data/missing/index.k',
      '/data/missing/home.k',
    ]);
  });

  it('preserves interface message properties from the loaded K-format config', async () => {
    const deckConfig = {
      homeMessage: 'Home',
      mosaicHint: 'Open mosaic',
      streakHint: 'Activity streak',
      mosaicHeading: 'Mosaic',
      sharedMosaicHeading: 'Shared',
      mosaicShareHint: 'Share mosaic',
      mosaicCloseHint: 'Close mosaic',
      mosaicIntro: 'Earn tiles.',
      mosaicOptionsPrompt: 'Choose:',
      preloadedDataHeading: 'Decks',
      startButton: 'Begin',
      ratingLabel5: 'Excellent',
      resultsMessage: 'Results',
    };
    vi.stubGlobal('fetch', vi.fn<typeof fetch>().mockResolvedValue(createResponse(JSON.stringify(deckConfig))));

    await expect(loadItems('/science')).resolves.toEqual([deckConfig]);
  });

  it('loads hidden files when a token matches the route segment', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockImplementation(async (input, init) => {
      if (String(input) === '/private.php') {
        expect(init?.method).toBe('POST');
        expect(JSON.parse(String(init?.body))).toEqual({
          segments: [{ segment: 'private', files: ['private.k', 'private/index.k', 'private/home.k'] }],
          tokens: ['A'.repeat(43)],
        });
        return createResponse(
          JSON.stringify({
            segments: ['private'],
            files: [{ segment: 'private', name: 'private.k', content: '{ title: "Private" }' }],
          }),
          200,
          'application/json',
        );
      }

      return createResponse('', 404);
    });
    vi.stubGlobal('fetch', fetchMock);

    await expect(loadItems('/private', ['A'.repeat(43)])).resolves.toEqual([{ title: 'Private' }]);
    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([
      '/private.php',
      '/data/index.k',
      '/data/private.k',
      '/data/private/index.k',
      '/data/private/home.k',
    ]);
  });

  it('loads private namespace files for their matching segment', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockImplementation(async (input, init) => {
      if (String(input) === '/private.php') {
        expect(JSON.parse(String(init?.body))).toEqual({
          segments: [{ segment: 'es:help', files: ['es/index.k', 'es/help.k'] }],
          tokens: ['A'.repeat(43)],
        });
        return createResponse(
          JSON.stringify({
            segments: ['es:help'],
            files: [
              { segment: 'es:help', name: 'es/index.k', content: '{ heading: "Private" }' },
              { segment: 'es:help', name: 'es/help.k', content: '{ intro: "Help" }' },
            ],
          }),
          200,
          'application/json',
        );
      }
      return createResponse('', 404);
    });
    vi.stubGlobal('fetch', fetchMock);

    await expect(loadItems('/es:help', ['A'.repeat(43)])).resolves.toEqual([{ heading: 'Private', intro: 'Help' }]);
    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([
      '/private.php',
      '/data/index.k',
      '/data/es/index.k',
      '/data/es/help.k',
    ]);
  });

  it('merges public and private files in order without losing either set of cards', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockImplementation(async (input) => {
      switch (String(input)) {
        case '/private.php':
          return createResponse(
            JSON.stringify({
              segments: ['test'],
              files: [
                {
                  segment: 'test',
                  name: 'test.k',
                  content: '{ title: "Purchased", intro: "Private" }\n\nPrivate card',
                },
              ],
            }),
            200,
            'application/json',
          );
        case '/data/test.k':
          return createResponse('{ title: "Preview", heading: "Public heading", intro: "Sale link" }\n\nPreview card');
        case '/data/test/index.k':
          return createResponse('{ homeMessage: "Namespace public" }');
        default:
          return createResponse('', 404);
      }
    });
    vi.stubGlobal('fetch', fetchMock);

    const [config, ...items] = await loadItems('/test', ['A'.repeat(43)]);

    expect(config).toEqual({
      title: 'Purchased',
      heading: 'Public heading',
      intro: 'Private',
      homeMessage: 'Namespace public',
    });
    expect(items.map(({ task }) => task)).toEqual(['Preview card', 'Private card']);
    expect(fetchMock).toHaveBeenCalledWith('/data/test.k', { cache: 'no-store' });
    expect(fetchMock).toHaveBeenCalledWith('/data/test/index.k', { cache: 'no-store' });
  });

  it('still loads private content when its public counterpart fails', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn<typeof fetch>().mockImplementation(async (input) => {
        if (String(input) === '/private.php') {
          return createResponse(
            JSON.stringify({
              segments: ['test'],
              files: [{ segment: 'test', name: 'test.k', content: '{ title: "Private" }' }],
            }),
            200,
            'application/json',
          );
        }
        return createResponse('', String(input) === '/data/test.k' ? 500 : 404);
      }),
    );

    await expect(loadItems('/test', ['A'.repeat(43)])).resolves.toEqual([{ title: 'Private' }]);
    expect(showAlert).toHaveBeenCalledWith('Unable to load "test.k": 500.');
  });

  it('keeps namespace file order when combining public and private versions', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockImplementation(async (input) => {
      switch (String(input)) {
        case '/private.php':
          return createResponse(
            JSON.stringify({
              segments: ['es:deck'],
              files: [
                {
                  segment: 'es:deck',
                  name: 'es/index.k',
                  content: '{ title: "Private index", intro: "Private index" }',
                },
                { segment: 'es:deck', name: 'es/deck.k', content: '{ intro: "Private deck" }' },
              ],
            }),
            200,
            'application/json',
          );
        case '/data/es/index.k':
          return createResponse('{ title: "Public index" }');
        case '/data/es/deck.k':
          return createResponse('{ title: "Public deck", intro: "Public deck" }');
        default:
          return createResponse('', 404);
      }
    });
    vi.stubGlobal('fetch', fetchMock);

    await expect(loadItems('/es:deck', ['A'.repeat(43)])).resolves.toEqual([
      { title: 'Public deck', intro: 'Private deck' },
    ]);
  });

  it('loads the authorized private global index after the public index', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn<typeof fetch>().mockImplementation(async (input) => {
        if (String(input) === '/private.php') {
          return createResponse(
            JSON.stringify({
              segments: ['index'],
              files: [{ segment: 'index', name: 'index.k', content: '{ title: "Private" }' }],
            }),
            200,
            'application/json',
          );
        }
        return createResponse('{ title: "Public", intro: "Shared" }');
      }),
    );

    await expect(loadItems('/index', ['A'.repeat(43)])).resolves.toEqual([{ title: 'Private', intro: 'Shared' }]);
  });

  it('loads normal files when no token matches the route segment', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockImplementation(async (input) => {
      if (String(input) === '/private.php') {
        return createResponse(JSON.stringify({ segments: [], files: [] }), 200, 'application/json');
      }
      if (String(input) === '/data/private.k') {
        return createResponse('{ title: "Public" }');
      }
      return createResponse('', 404);
    });
    vi.stubGlobal('fetch', fetchMock);

    await expect(loadItems('/private', ['invalid-token'])).resolves.toEqual([{ title: 'Public' }]);
    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([
      '/private.php',
      '/data/index.k',
      '/data/private.k',
      '/data/private/index.k',
      '/data/private/home.k',
    ]);
  });

  it('uses private files only for segments matched by a token', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockImplementation(async (input, init) => {
      if (String(input) === '/private.php') {
        expect(JSON.parse(String(init?.body))).toEqual({
          segments: [
            { segment: 'public', files: ['public.k', 'public/index.k', 'public/home.k'] },
            { segment: 'private', files: ['private.k', 'private/index.k', 'private/home.k'] },
          ],
          tokens: ['A'.repeat(43)],
        });
        return createResponse(
          JSON.stringify({
            segments: ['private'],
            files: [{ segment: 'private', name: 'private.k', content: '{ title: "Private" }' }],
          }),
          200,
          'application/json',
        );
      }
      if (String(input) === '/data/public.k') {
        return createResponse('{ title: "Public" }');
      }
      return createResponse('', 404);
    });
    vi.stubGlobal('fetch', fetchMock);

    await expect(loadItems('/public/private', ['A'.repeat(43)])).resolves.toEqual([{ title: 'Private' }]);
    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([
      '/private.php',
      '/data/index.k',
      '/data/public.k',
      '/data/public/index.k',
      '/data/public/home.k',
      '/data/private.k',
      '/data/private/index.k',
      '/data/private/home.k',
    ]);
  });

  it('loads normal files when private-file lookup is unavailable', async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockImplementation(async (input) =>
        String(input) === '/private.php' ? createResponse('', 503) : createResponse('', 404),
      );
    vi.stubGlobal('fetch', fetchMock);

    await expect(loadItems('/private', ['invalid-token'])).resolves.toEqual([{}]);
    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([
      '/private.php',
      '/data/index.k',
      '/data/private.k',
      '/data/private/index.k',
      '/data/private/home.k',
    ]);
    expect(showAlert).toHaveBeenCalledWith('Unable to load private data.');
  });

  it('ignores route segments without a matching deck file', async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockImplementation(async (input) => createResponse('', String(input) === '/data/missing.k' ? 403 : 404));
    vi.stubGlobal('fetch', fetchMock);

    expect(await loadItems('/missing/not-found')).toEqual([{}]);
    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([
      '/data/index.k',
      '/data/missing.k',
      '/data/missing/index.k',
      '/data/missing/home.k',
      '/data/not-found.k',
      '/data/not-found/index.k',
      '/data/not-found/home.k',
    ]);
  });

  it('ignores empty responses for absent data files', async () => {
    const response = createResponse('', 204);
    const readBody = vi.spyOn(response, 'text');
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(response);
    vi.stubGlobal('fetch', fetchMock);

    await expect(loadItems('/missing')).resolves.toEqual([{}]);
    expect(fetchMock).toHaveBeenCalledWith('/data/missing.k', { cache: 'no-store' });
    expect(readBody).not.toHaveBeenCalled();
    expect(showAlert).not.toHaveBeenCalled();
  });

  it('loads remote K data when a URL appears in its own block and ignores failed loads', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockImplementation(async (input) => {
      switch (String(input)) {
        case '/data/remote.k':
          return createResponse('https://example.com/remote.k');
        case 'https://example.com/remote.k':
          return createResponse('{ title: "Remote" }\n# Remote\n\nWhat is the answer?\n42');
        case '/data/broken.k':
          return createResponse('https://example.com/bad.k');
        case 'https://example.com/bad.k':
          throw new Error('network down');
        default:
          return createResponse('', 404);
      }
    });
    vi.stubGlobal('fetch', fetchMock);

    expect(await loadItems('/remote')).toEqual([
      { title: 'Remote', mode: 'shuffle' },
      expect.objectContaining({
        topic: 'Remote',
        task: 'What is the answer?',
        solution: '42',
        type: ITEM_TYPES.flash,
        id: 0,
        rating: 0,
        responses: [],
      }),
    ]);

    fetchMock.mockClear();

    expect(await loadItems('/broken')).toEqual([{}]);
  });

  it('ignores SPA fallback HTML returned for a missing deck file', async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockImplementation(async (input) =>
        String(input) === '/data/missing.k'
          ? createResponse('<!doctype html><html><body>App</body></html>', 200, 'text/html')
          : createResponse('', 404),
      );
    vi.stubGlobal('fetch', fetchMock);

    expect(await loadItems('/missing')).toEqual([{}]);
    expect(fetchMock).toHaveBeenCalledWith('/data/missing.k', { cache: 'no-store' });
  });

  it('ignores HTML deck file responses even when their content type is incorrect', async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockImplementation(async (input) =>
        String(input) === '/data/missing.k'
          ? createResponse('<html><body>App</body></html>', 200, 'text/plain')
          : createResponse('', 404),
      );
    vi.stubGlobal('fetch', fetchMock);

    expect(await loadItems('/missing')).toEqual([{}]);
  });

  it('does not fetch traversal segments or decoded path separators', async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockImplementation(async (input) =>
        String(input) === '/data/dev.k' ? createResponse('Dev\n\nQuestion?\nAnswer.') : createResponse('', 404),
      );
    vi.stubGlobal('fetch', fetchMock);

    await loadItems('/%2e%2e/%2Fsecret/dev');

    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([
      '/data/index.k',
      '/data/dev.k',
      '/data/dev/index.k',
      '/data/dev/home.k',
    ]);
  });

  it('reports errors other than a missing deck file', async () => {
    globalThis.fetch = vi.fn<typeof fetch>().mockResolvedValue(createResponse('', 500));

    await expect(loadItems('/dev')).resolves.toEqual([{}]);
    expect(showAlert).toHaveBeenCalledWith('Unable to load "dev.k": 500.');
  });
});
