import { copyMosaicUrl } from './copy-mosaic-url';
import { showMessage } from '../../ui/message/show-message';

vi.mock('../../ui/message/show-message', () => ({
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

  it('shows an alert when clipboard access is unavailable', async () => {
    vi.stubGlobal('navigator', {});

    await expect(copyMosaicUrl({}, 'https://example.com/k/science')).resolves.toBeUndefined();
    expect(showMessage).toHaveBeenCalledWith('The clipboard is not available.', true);
    vi.unstubAllGlobals();
  });
});
