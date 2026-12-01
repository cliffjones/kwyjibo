import { createAppStore } from '..';
import { selectStreakLength } from './select-streak-length';

describe('selectStreakLength', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('selects the number of days between the streak boundaries', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2024-01-03T00:00:00Z'));
    window.localStorage.setItem(
      'kwyjibo',
      JSON.stringify({
        streakStart: Date.UTC(2024, 0, 1),
        streakEnd: Date.UTC(2024, 0, 3),
      }),
    );

    expect(selectStreakLength(createAppStore('/streak').getState())).toBe(3);
  });
});
