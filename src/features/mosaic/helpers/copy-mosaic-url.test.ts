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

    await copyMosaicUrl({ '0,0': '#123456' });

    expect(writeText).toHaveBeenCalledWith('https://kwyj.app/m:00123456');
    vi.unstubAllGlobals();
  });

  it('uses configured clipboard messages', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal('navigator', { clipboard: { writeText } });

    await copyMosaicUrl({}, {
      mosaicUrlCopiedMessage: 'Copied custom link.',
    });

    expect(showMessage).toHaveBeenCalledWith('Copied custom link.');
    vi.unstubAllGlobals();
  });

  it('shows an alert when clipboard access is unavailable', async () => {
    vi.stubGlobal('navigator', {});

    await expect(copyMosaicUrl({})).resolves.toBeUndefined();
    expect(showMessage).toHaveBeenCalledWith('The clipboard is not available.', true);
    vi.unstubAllGlobals();
  });

  it('uses configured clipboard alert text', async () => {
    vi.stubGlobal('navigator', {});

    await copyMosaicUrl({}, {
      clipboardUnavailableMessage: 'Clipboard unavailable.',
    });

    expect(showMessage).toHaveBeenCalledWith('Clipboard unavailable.', true);
    vi.unstubAllGlobals();
  });
});
