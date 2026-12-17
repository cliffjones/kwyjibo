import { createMosaicUrl } from './create-mosaic-url';

describe('createMosaicUrl', () => {
  it('creates a canonical shared mosaic URL', () => {
    expect(createMosaicUrl({ '0,0': '#123456' })).toBe('https://kwyj.app/m:00123456');
  });
});
