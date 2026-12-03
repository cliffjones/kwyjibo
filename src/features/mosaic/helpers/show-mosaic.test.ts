import type { NavigateOptions, To } from 'react-router';
import { showMosaic } from './show-mosaic';

describe('showMosaic', () => {
  it('replaces help and mosaic segments with the editable route', () => {
    const navigate = vi.fn<(to: To | number, options?: NavigateOptions) => void>();
    showMosaic('/science/h/m:abc/math/m', navigate);
    expect(navigate).toHaveBeenCalledWith({ pathname: '/science/math/m' });
  });

  it('opens the mosaic from the root', () => {
    const navigate = vi.fn<(to: To | number, options?: NavigateOptions) => void>();
    showMosaic('/', navigate);
    expect(navigate).toHaveBeenCalledWith({ pathname: '/m' });
  });
});
