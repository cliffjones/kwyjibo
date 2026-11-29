import { DAY_IN_MS } from './constants';

// Determines the number of days from a given timestamp to now or a specified time.
export const countDaysSince = (startTime: number, endTime?: number) => {
  if (!startTime) {
    return 0;
  }

  return Math.round(((endTime ?? Date.now()) - startTime) / DAY_IN_MS);
};
