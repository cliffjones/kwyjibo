import workerSource from './service-worker.js?raw';

type WorkerEvent = {
  request: { method: string; mode: string; url: string };
  respondWith: (response: Promise<unknown>) => void;
  waitUntil: (promise: Promise<unknown>) => void;
};

const createEvent = (overrides: Partial<WorkerEvent>): WorkerEvent => ({
  request: { method: 'GET', mode: 'cors', url: '' },
  respondWith: vi.fn(),
  waitUntil: vi.fn(),
  ...overrides,
});

const setupWorker = () => {
  const handlers: Record<string, (event: WorkerEvent) => void> = {};
  const cache = { match: vi.fn(), addAll: vi.fn().mockResolvedValue(undefined) };
  const storage = {
    open: vi.fn().mockResolvedValue(cache),
    keys: vi.fn().mockResolvedValue([]),
    delete: vi.fn().mockResolvedValue(true),
  };
  const fetchMock = vi.fn();
  const scope = 'https://example.com/k/';
  const worker = workerSource
    .replace('__APP_SHELL_FILES__', JSON.stringify(['index.html', 'assets/app.js']))
    .replace('__APP_SHELL_VERSION__', JSON.stringify('current'));
  new Function('self', 'caches', 'fetch', worker)(
    { registration: { scope }, addEventListener: (type: string, handler: (event: WorkerEvent) => void) => {
      handlers[type] = handler;
    } },
    storage,
    fetchMock,
  );
  return { handlers, cache, storage, fetchMock, scope };
};

describe('offline app shell', () => {
  it('preloads the shell and versioned assets within the app scope', async () => {
    const { handlers, cache } = setupWorker();
    const waitUntil = vi.fn();
    handlers.install(createEvent({ waitUntil }));
    await waitUntil.mock.calls[0][0];
    expect(cache.addAll).toHaveBeenCalledWith([
      'https://example.com/k/index.html', 'https://example.com/k/assets/app.js',
    ]);
  });

  it('serves the cached shell on offline navigation and matches assets despite Vary headers', async () => {
    const { handlers, cache, fetchMock } = setupWorker();
    const respondWith = vi.fn();
    cache.match.mockResolvedValue('cached response');
    fetchMock.mockRejectedValue(new Error('offline'));

    handlers.fetch(createEvent({
      request: { method: 'GET', mode: 'navigate', url: 'https://example.com/k/deck' },
      respondWith,
    }));
    await expect(respondWith.mock.calls[0][0]).resolves.toBe('cached response');
    expect(cache.match).toHaveBeenCalledWith('https://example.com/k/index.html');

    respondWith.mockClear();
    handlers.fetch(createEvent({
      request: { method: 'GET', mode: 'cors', url: 'https://example.com/k/assets/app.js' },
      respondWith,
    }));
    await expect(respondWith.mock.calls[0][0]).resolves.toBe('cached response');
    expect(cache.match).toHaveBeenLastCalledWith(
      expect.objectContaining({ url: 'https://example.com/k/assets/app.js' }),
      { ignoreVary: true },
    );
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('removes old shell versions without deleting deck caches', async () => {
    const { handlers, storage, scope } = setupWorker();
    storage.keys.mockResolvedValue([`kwyjibo-shell:${scope}:old`, `kwyjibo-shell:${scope}:current`, 'kwyjibo-decks:/k/']);
    const waitUntil = vi.fn();
    handlers.activate(createEvent({ waitUntil }));
    await waitUntil.mock.calls[0][0];
    expect(storage.delete).toHaveBeenCalledOnce();
    expect(storage.delete).toHaveBeenCalledWith(`kwyjibo-shell:${scope}:old`);
  });
});
