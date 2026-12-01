import { copyMosaicUrl } from './copy-mosaic-url';
import { showMessage } from '../../../ui/message/helpers/show-message';

vi.mock('../../../ui/message/helpers/show-message', () => ({
  showMessage: vi.fn(),
}));

describe('copyMosaicUrl', () => {
  beforeEach(() => {
    vi.mocked(showMessage).mockClear();
  });

  it('copies the generated mosaic URL', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal('navigator', { clipboard: { writeText } });

    await copyMosaicUrl({ '0,0': '#123456' }, 'https://example.com/k/science?mode=quick');

    expect(writeText).toHaveBeenCalledWith('https://example.com/k/science/m:00123456?mode=quick');
    vi.unstubAllGlobals();
  });

  it('uses configured clipboard messages', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal('navigator', { clipboard: { writeText } });

    await copyMosaicUrl({}, 'https://example.com/k', {
      mosaicUrlCopiedMessage: 'Copied custom link.',
    });

    expect(showMessage).toHaveBeenCalledWith('Copied custom link.');
    vi.unstubAllGlobals();
  });

  it('shows an alert when clipboard access is unavailable', async () => {
    vi.stubGlobal('navigator', {});

    await expect(copyMosaicUrl({}, 'https://example.com/k/science')).resolves.toBeUndefined();
    expect(showMessage).toHaveBeenCalledWith('The clipboard is not available.', true);
    vi.unstubAllGlobals();
  });

  it('uses configured clipboard alert text', async () => {
    vi.stubGlobal('navigator', {});

    await copyMosaicUrl({}, 'https://example.com/k', {
      clipboardUnavailableMessage: 'Clipboard unavailable.',
    });

    expect(showMessage).toHaveBeenCalledWith('Clipboard unavailable.', true);
    vi.unstubAllGlobals();
  });
});
