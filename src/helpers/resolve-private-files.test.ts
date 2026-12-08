import { LANG } from '../constants';
import * as alerts from '../ui/message/helpers/show-alert';
import { resolvePrivateFiles } from './resolve-private-files';

describe('resolvePrivateFiles', () => {
  const segments = [{ segment: 'private', files: ['private.k'] }];

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('does not request private files without segments or tokens', async () => {
    const fetchMock = vi.fn<typeof fetch>();
    vi.stubGlobal('fetch', fetchMock);
    await expect(resolvePrivateFiles(segments, [])).resolves.toEqual({ segments: new Set(), files: new Map() });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('requests files and returns matching segments and content', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue({
      ok: true,
      json: async () => ({
        segments: ['private'],
        files: [{ segment: 'private', name: 'private.k', content: 'Secret data' }],
      }),
    } as Response);
    vi.stubGlobal('fetch', fetchMock);

    const result = await resolvePrivateFiles(segments, ['token']);
    expect(fetchMock).toHaveBeenCalledWith(expect.stringContaining('private.php'), expect.objectContaining({
      method: 'POST',
      body: JSON.stringify({ segments, tokens: ['token'] }),
    }));
    expect(result).toEqual({ segments: new Set(['private']), files: new Map([['private.k', 'Secret data']]) });
  });

  it('rejects unrequested file names and reports the failure', async () => {
    vi.stubGlobal('fetch', vi.fn<typeof fetch>().mockResolvedValue({
      ok: true,
      json: async () => ({
        segments: ['private'],
        files: [{ segment: 'private', name: 'other.k', content: 'data' }],
      }),
    } as Response));
    const alert = vi.spyOn(alerts, 'showAlert').mockImplementation(() => {});

    await expect(resolvePrivateFiles(segments, ['token'])).resolves.toEqual({ segments: new Set(), files: new Map() });
    expect(alert).toHaveBeenCalledWith(LANG.unableToLoadPrivateDataMessage);
  });

  it('treats unavailable uncached private decks as missing', async () => {
    vi.stubGlobal('fetch', vi.fn<typeof fetch>().mockRejectedValue(new Error('offline')));
    const alert = vi.spyOn(alerts, 'showAlert').mockImplementation(() => {});
    const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});

    await expect(resolvePrivateFiles(segments, ['token'])).resolves.toEqual({ segments: new Set(), files: new Map() });
    expect(alert).not.toHaveBeenCalled();
    expect(warning).toHaveBeenCalled();
  });

  it('treats a disconnected response body like an unavailable private deck', async () => {
    const response = new Response('{}');
    vi.spyOn(response, 'json').mockRejectedValue(new TypeError('connection lost'));
    vi.stubGlobal('fetch', vi.fn<typeof fetch>().mockResolvedValue(response));
    const alert = vi.spyOn(alerts, 'showAlert').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});

    await expect(resolvePrivateFiles(segments, ['token'])).resolves.toEqual({ segments: new Set(), files: new Map() });
    expect(alert).not.toHaveBeenCalled();
  });
});
