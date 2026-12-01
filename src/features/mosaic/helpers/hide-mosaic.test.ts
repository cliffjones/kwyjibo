import type { NavigateOptions, To } from 'react-router';
import { hideMosaic } from './hide-mosaic';

describe('hideMosaic', () => {
  it('removes mosaic route segments while keeping other segments', () => {
    const navigate = vi.fn<(to: To | number, options?: NavigateOptions) => void>();
    hideMosaic('/science/m:abc/m/math', navigate);
    expect(navigate).toHaveBeenCalledWith({ pathname: '/science/math' });
  });

  it('returns to the root when no other route remains', () => {
    const navigate = vi.fn<(to: To | number, options?: NavigateOptions) => void>();
    hideMosaic('/m', navigate);
    expect(navigate).toHaveBeenCalledWith({ pathname: '/' });
  });
});
