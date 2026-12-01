import { isMosaicState } from './is-mosaic-state';

describe('isMosaicState', () => {
  const mosaic = { tiles: { '0,1': '#123456' }, currentColor: '#abcdef', colorOptions: ['#abcdef'] };

  it('accepts a valid mosaic and the eraser selection', () => {
    expect(isMosaicState(mosaic)).toBe(true);
    expect(isMosaicState({ ...mosaic, currentColor: 'transparent' })).toBe(true);
  });

  it('rejects invalid palettes, selections, and tile coordinates', () => {
    expect(isMosaicState(null)).toBe(false);
    expect(isMosaicState({ ...mosaic, colorOptions: [] })).toBe(false);
    expect(isMosaicState({ ...mosaic, currentColor: '#000000' })).toBe(false);
    expect(isMosaicState({ ...mosaic, tiles: { '-1,0': '#123456' } })).toBe(false);
    expect(isMosaicState({ ...mosaic, tiles: { '0,0': 'transparent' } })).toBe(false);
  });
});
