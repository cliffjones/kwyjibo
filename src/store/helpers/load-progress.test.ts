import * as rootData from './load-root-data';
import { loadProgress } from './load-progress';

describe('loadProgress', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('loads finite progress values and defaults invalid values to zero', () => {
    vi.spyOn(rootData, 'loadRootData').mockReturnValue({
      pointBalance: 1.5,
      streakStart: Infinity,
      streakEnd: '123',
    });

    expect(loadProgress()).toEqual({ pointBalance: 1.5, streakStart: 0, streakEnd: 0 });
  });
});
