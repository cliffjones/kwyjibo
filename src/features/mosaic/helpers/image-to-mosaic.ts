import { showAlert } from '../../../ui/message/helpers/show-alert';
import { MOSAIC_GRID_SIZE } from '../constants';
import { isValidMosaicCoordinate } from './is-valid-mosaic-coordinate';

type PixelData = Pick<ImageData, 'data' | 'height' | 'width'>;

const EXPECTED_WIDTH = MOSAIC_GRID_SIZE * 2 - 1;
const EXPECTED_HEIGHT = MOSAIC_GRID_SIZE * 2;

const toHex = (value: number) => value.toString(16).padStart(2, '0');

const pixelsToMosaic = (image: PixelData): Record<string, string> | null => {
  if (image.width !== EXPECTED_WIDTH || image.height !== EXPECTED_HEIGHT) {
    showAlert(`Mosaic images must be ${EXPECTED_WIDTH} by ${EXPECTED_HEIGHT} pixels.`);
    return null;
  }

  if (image.data.length !== image.width * image.height * 4) {
    showAlert('Mosaic image pixel data is incomplete.');
    return null;
  }

  const tiles: Record<string, string> = {};
  for (let y = 0; y < MOSAIC_GRID_SIZE; y++) {
    for (let x = 0; x < MOSAIC_GRID_SIZE; x++) {
      if (!isValidMosaicCoordinate(x, y)) {
        continue;
      }

      const pixelIndex = (y * 2 * image.width + x * 2 + (y % 2)) * 4;
      const [red, green, blue, alpha] = image.data.slice(pixelIndex, pixelIndex + 4);
      if (alpha === 0) {
        continue;
      }

      tiles[`${x},${y}`] = `#${toHex(red)}${toHex(green)}${toHex(blue)}`;
    }
  }

  return tiles;
};

const loadImage = (filename: string): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`Unable to load mosaic image "${filename}".`));
    image.src = `${import.meta.env.BASE_URL}${filename.replace(/^\/+/, '')}`;
  });

export const imageToMosaic = async (filename: string): Promise<Record<string, string> | null> => {
  const image = await loadImage(filename);
  const canvas = document.createElement('canvas');
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
  const context = canvas.getContext('2d');
  if (!context) {
    showAlert('Canvas drawing is unavailable.');
    return null;
  }

  context.drawImage(image, 0, 0);
  return pixelsToMosaic(context.getImageData(0, 0, canvas.width, canvas.height));
};
