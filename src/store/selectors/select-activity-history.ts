import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '..';
import { loadActivityHistory } from '../helpers/load-activity-history';

export const selectActivityHistory = createSelector(
  [
    (state: RootState) => state.kwyjibo.sourcePath,
    (state: RootState) => state.kwyjibo.history,
  ],
  loadActivityHistory,
);

export const selectActivityHistoryLength = createSelector(
  [selectActivityHistory],
  (history) => history.length,
);
