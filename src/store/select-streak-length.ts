import type { RootState } from '.';
import { countDaysSince } from '../processing/count-days-since';

export const selectStreakLength = (state: RootState) => countDaysSince(state.streakStart, state.streakEnd) + 1;
