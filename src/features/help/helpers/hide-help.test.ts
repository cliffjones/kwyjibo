import type { NavigateOptions, To } from 'react-router';
import { hideHelp } from './hide-help';

describe('hideHelp', () => {
  it('removes all help segments without removing similar names', () => {
    const navigate = vi.fn<(to: To | number, options?: NavigateOptions) => void>();
    hideHelp('/science/h/help/h/es:help', navigate);
    expect(navigate).toHaveBeenCalledWith({ pathname: '/science/help/es:help' });
  });

  it('returns to the root when only help segments remain', () => {
    const navigate = vi.fn<(to: To | number, options?: NavigateOptions) => void>();
    hideHelp('/h/h', navigate);
    expect(navigate).toHaveBeenCalledWith({ pathname: '/' });
  });
});
