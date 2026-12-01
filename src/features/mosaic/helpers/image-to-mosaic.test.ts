import { MOSAIC_GRID_SIZE } from '../constants';
import { imageToMosaic } from './image-to-mosaic';
import { showAlert } from '../../../ui/message/helpers/show-alert';

vi.mock('../../../ui/message/helpers/show-alert', () => ({
  showAlert: vi.fn(),
}));

const createImage = () => ({
  width: MOSAIC_GRID_SIZE * 2 - 1,
  height: MOSAIC_GRID_SIZE * 2,
  data: new Uint8ClampedArray((MOSAIC_GRID_SIZE * 2 - 1) * (MOSAIC_GRID_SIZE * 2) * 4),
});

const setPixel = (
  image: ReturnType<typeof createImage>,
  x: number,
  y: number,
  color: [number, number, number, number],
) => {
  image.data.set(color, (y * image.width + x) * 4);
};

describe('imageToMosaic', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    vi.mocked(showAlert).mockClear();
  });

  it('loads a public image and maps its pixels into mosaic coordinates', async () => {
    const image = createImage();
    setPixel(image, 0, 0, [1, 2, 3, 255]);
    setPixel(image, 48, 48, [254, 128, 0, 255]);
    setPixel(image, 1, 2, [10, 11, 12, 255]);
    const drawImage = vi.fn();
    vi.stubGlobal(
      'Image',
      class {
        naturalWidth = image.width;
        naturalHeight = image.height;
        onload: (() => void) | null = null;
        onerror: (() => void) | null = null;
        set src(value: string) {
          expect(value).toBe('/brak.png');
          queueMicrotask(() => this.onload?.());
        }
      },
    );
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
      drawImage,
      getImageData: vi.fn(() => image),
    } as unknown as CanvasRenderingContext2D);

    await expect(imageToMosaic('brak.png')).resolves.toEqual({
      '0,0': '#010203',
      '0,1': '#0a0b0c',
      '24,24': '#fe8000',
    });
    expect(drawImage).toHaveBeenCalledTimes(1);
  });

  it('omits fully transparent pixels', async () => {
    const image = createImage();
    setPixel(image, 2, 0, [255, 255, 255, 0]);
    setPixel(image, 4, 0, [0, 255, 0, 1]);

    vi.stubGlobal(
      'Image',
      class {
        naturalWidth = image.width;
        naturalHeight = image.height;
        onload: (() => void) | null = null;
        onerror: (() => void) | null = null;
        set src(_: string) {
          queueMicrotask(() => this.onload?.());
        }
      },
    );
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
      drawImage: vi.fn(),
      getImageData: vi.fn(() => image),
    } as unknown as CanvasRenderingContext2D);

    await expect(imageToMosaic('transparent.png')).resolves.toEqual({ '2,0': '#00ff00' });
  });

  it('reports load failures and invalid image dimensions', async () => {
    vi.stubGlobal(
      'Image',
      class {
        naturalWidth = 48;
        naturalHeight = 50;
        onload: (() => void) | null = null;
        onerror: (() => void) | null = null;
        set src(_: string) {
          queueMicrotask(() => this.onload?.());
        }
      },
    );
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
      drawImage: vi.fn(),
      getImageData: vi.fn(() => ({
        width: 48,
        height: 50,
        data: new Uint8ClampedArray(48 * 50 * 4),
      })),
    } as unknown as CanvasRenderingContext2D);

    await expect(imageToMosaic('wrong.png')).resolves.toBeNull();
    expect(showAlert).toHaveBeenCalledWith('Mosaic images must be 49 by 50 pixels.');

    vi.stubGlobal(
      'Image',
      class {
        onerror: (() => void) | null = null;
        set src(_: string) {
          queueMicrotask(() => this.onerror?.());
        }
      },
    );
    await expect(imageToMosaic('missing.png')).rejects.toThrow('Unable to load mosaic image "missing.png".');
  });
});
