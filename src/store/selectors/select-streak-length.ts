import type { RootState } from '..';
import { countDaysSince } from '../../utils/count-days-since';

export const selectStreakLength = (state: RootState) => countDaysSince(state.streakStart, state.streakEnd) + 1;
