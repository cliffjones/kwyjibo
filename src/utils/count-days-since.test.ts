import { DAY_IN_MS } from './constants';
import { countDaysSince } from './count-days-since';

describe('countDaysSince', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('rounds the difference between supplied timestamps', () => {
    expect(countDaysSince(DAY_IN_MS, DAY_IN_MS * 3.6)).toBe(3);
    expect(countDaysSince(DAY_IN_MS * 3, DAY_IN_MS)).toBe(-2);
    expect(countDaysSince(0, DAY_IN_MS)).toBe(0);
  });

  it('uses the current time when no end time is supplied', () => {
    vi.useFakeTimers();
    vi.setSystemTime(DAY_IN_MS * 4);
    expect(countDaysSince(DAY_IN_MS)).toBe(3);
  });
});
