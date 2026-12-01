import { getRandomColor } from '../../features/mosaic/helpers/get-random-color';
import { loadMosaic } from './load-mosaic';

describe('loadMosaic', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('loads mosaic data from global root storage', () => {
    const mosaic = { tiles: { '0,0': '#123456' }, currentColor: '#abcdef', colorOptions: ['#abcdef'] };
    window.localStorage.setItem('kwyjibo', JSON.stringify({ mosaic }));

    expect(loadMosaic()).toEqual(mosaic);
  });

  it('preserves mosaic data when the eraser is selected', () => {
    const mosaic = {
      tiles: { '0,0': '#123456' },
      currentColor: 'transparent',
      colorOptions: ['#abcdef', '#fedcba'],
    };
    window.localStorage.setItem('kwyjibo', JSON.stringify({ mosaic }));

    expect(loadMosaic()).toEqual(mosaic);
  });

  it('rejects transparent as a stored tile color or palette option', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.5);
    const invalidMosaics = [
      {
        tiles: { '0,0': 'transparent' },
        currentColor: 'transparent',
        colorOptions: ['#abcdef'],
      },
      {
        tiles: { '0,0': '#123456' },
        currentColor: 'transparent',
        colorOptions: ['transparent'],
      },
    ];

    invalidMosaics.forEach((mosaic) => {
      window.localStorage.setItem('kwyjibo', JSON.stringify({ mosaic }));
      expect(loadMosaic()).toEqual({
        tiles: {},
        currentColor: getRandomColor(),
        colorOptions: Array.from({ length: 10 }, getRandomColor),
      });
    });
  });

  it('creates an empty mosaic with a random current color when no data exists', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.5);

    expect(loadMosaic()).toEqual({
      tiles: {},
      currentColor: getRandomColor(),
      colorOptions: Array.from({ length: 10 }, getRandomColor),
    });
  });
});
