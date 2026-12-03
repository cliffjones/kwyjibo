import type { NavigateOptions, To } from 'react-router';
import { showHelp } from './show-help';

describe('showHelp', () => {
  it('replaces help and mosaic segments while preserving deck segments', () => {
    const navigate = vi.fn<(to: To | number, options?: NavigateOptions) => void>();
    showHelp('/science/h/m:abc/h/math', navigate);
    expect(navigate).toHaveBeenCalledWith({ pathname: '/science/math/h' });
  });

  it('opens help from the root', () => {
    const navigate = vi.fn<(to: To | number, options?: NavigateOptions) => void>();
    showHelp('/', navigate);
    expect(navigate).toHaveBeenCalledWith({ pathname: '/h' });
  });
});
