import { createAppStore } from '..';
import { ITEM_TYPES } from '../../helpers/constants';
import { respond } from '../actions';
import { selectActivityHistory, selectActivityHistoryLength } from './select-activity-history';

describe('selectActivityHistory', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('combines current and persisted history across paths without duplicating the current path', () => {
    const items = [{
      id: 0,
      type: ITEM_TYPES.simple,
      topic: '',
      task: 'Do it',
      solution: '',
      responses: [],
      rating: 0,
    }];
    const scienceStore = createAppStore('/activity-science', {}, items);
    scienceStore.dispatch(respond({ rating: 5 }));
    const mathStore = createAppStore('/activity-math', {}, items);
    mathStore.dispatch(respond({ rating: 5 }));

    const history = selectActivityHistory(mathStore.getState());

    expect(history).toHaveLength(2);
    expect(selectActivityHistoryLength(mathStore.getState())).toBe(2);
  });
});
