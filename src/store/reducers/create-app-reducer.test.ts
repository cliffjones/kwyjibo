import { ITEM_TYPES } from '../../helpers/constants';
import { reset, respond, selectTopics, setCustomData, setScrollPosition, startDeck } from '../actions';
import { createInitialState } from '../helpers/create-initial-state';
import { createAppReducer } from './create-app-reducer';

describe('createAppReducer', () => {
  const item = {
    id: 0,
    type: ITEM_TYPES.question,
    topic: 'Science',
    task: 'Question?',
    solution: 'Answer',
    responses: [],
    rating: 0,
  };

  it('records a response and removes a mastered item without mutating the input', () => {
    const initial = createInitialState('/science', {}, [item], '', false, 1);
    const reducer = createAppReducer(initial);
    const result = reducer(initial, respond({ rating: 5, response: 'Answer' }));

    expect(result.history).toEqual([
      expect.objectContaining({ task: 'Question?', rating: 5, response: 'Answer' }),
    ]);
    expect(result.currentId).toBeNull();
    expect(result.remainingIds).toEqual([]);
    expect(initial.currentId).toBe(0);
    expect(initial.history).toEqual([]);
  });

  it('starts a new deck and preserves selected topics and history when reset completes', () => {
    const initial = createInitialState('/science', {}, [item], '', false, 1);
    const reducer = createAppReducer(initial);
    const answered = reducer(initial, respond({ rating: 3 }));
    const selected = reducer(answered, selectTopics(['Science']));
    const withCustomData = reducer(selected, setCustomData('Another task'));
    const withScroll = reducer(withCustomData, setScrollPosition({ path: '/science/h', percentage: 12.5 }));
    const started = reducer(withScroll, startDeck());
    expect(started.items.map(({ task }) => task)).toContain('Another task');
    expect(started.history).toEqual(answered.history);
    expect(started.scrollPositions).toEqual({ '/science/h': 12.5 });

    const reloaded = reducer(started, reset.fulfilled({ path: '/science', items: [{}, item] }, 'request', '/science'));
    expect(reloaded.selectedTopics).toEqual(started.selectedTopics);
    expect(reloaded.history).toEqual(answered.history);
    expect(reloaded.scrollPositions).toEqual({ '/science/h': 12.5 });
    expect(reloaded.initializing).toBe(true);
  });
});
