import { ITEM_TYPES } from '../../helpers/constants';
import { reset, respond, selectTopics, setCustomData, setScrollPosition, startDeck } from '../actions';
import { createInitialState } from '../helpers/create-initial-state';
import { createAppReducer } from './create-app-reducer';

describe('createAppReducer', () => {
  const item = {
    id: 0,
    type: ITEM_TYPES.flash,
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

    expect(result.history).toEqual([expect.objectContaining({ task: 'Question?', rating: 5, response: 'Answer' })]);
    expect(result.currentId).toBeNull();
    expect(result.remainingIds).toEqual([]);
    expect(initial.currentId).toBe(0);
    expect(initial.history).toEqual([]);
  });

  it('preserves list-mode item order while ratings are applied and mastered items are removed', () => {
    const second = { ...item, id: 1, task: 'Second?' };
    const third = { ...item, id: 2, task: 'Third?' };
    const initial = createInitialState('/science', { mode: 'list' }, [item, second, third], '', false, 1);
    const reducer = createAppReducer(initial);

    expect(initial.items.map(({ task }) => task)).toEqual(['Question?', 'Second?', 'Third?']);
    const rated = reducer(initial, respond({ itemId: 1, rating: 4 }));
    expect(rated.items.map(({ task }) => task)).toEqual(['Question?', 'Second?', 'Third?']);
    expect(rated.remainingIds).toEqual([0, 1, 2]);

    const mastered = reducer(rated, respond({ itemId: 0, rating: 5 }));
    expect(mastered.items.map(({ task }) => task)).toEqual(['Question?', 'Second?', 'Third?']);
    expect(mastered.remainingIds).toEqual([1, 2]);
    expect(mastered.currentId).toBe(1);
  });

  it('removes quiz-mode items after any rating while advancing like shuffle mode', () => {
    const second = { ...item, id: 1, task: 'Second?' };
    const initial = createInitialState('/science', { mode: 'quiz' }, [item, second], '', false, 1);
    const reducer = createAppReducer(initial);
    const firstId = initial.currentId ?? 0;
    const nextId = firstId === 0 ? 1 : 0;

    const rated = reducer(initial, respond({ rating: 1 }));

    expect(rated.remainingIds).toEqual([nextId]);
    expect(rated.currentId).toBe(nextId);
    expect(rated.history).toHaveLength(1);
  });

  it('removes the final quiz-mode item on a successful rating', () => {
    const initial = createInitialState('/science', { mode: 'quiz' }, [item], '', false, 1);
    const reducer = createAppReducer(initial);

    const rated = reducer(initial, respond({ rating: 5 }));

    expect(rated.remainingIds).toEqual([]);
    expect(rated.currentId).toBeNull();
  });

  it('preserves book-mode item order and removes individually mastered items', () => {
    const second = { ...item, id: 1, task: 'Second?' };
    const initial = createInitialState('/book', { mode: 'book' }, [item, second], '', false, 1);
    const reducer = createAppReducer(initial);

    expect(initial.deckConfig.binary).toBe(true);
    expect(initial.items.map(({ task }) => task)).toEqual(['Question?', 'Second?']);

    const rated = reducer(initial, respond({ itemId: 1, rating: 5 }));
    expect(rated.remainingIds).toEqual([0]);
  });

  it.each([ITEM_TYPES.simple, ITEM_TYPES.flash, ITEM_TYPES.input, ITEM_TYPES.choice])(
    'ends a game on Done for a %s card without choices',
    (type) => {
      const second = { ...item, id: 1, task: 'Second?' };
      const initial = createInitialState('/game', { mode: 'game' }, [{ ...item, type }, second], '', false, 1);
      const reducer = createAppReducer(initial);

      const rated = reducer(initial, respond({ rating: 5 }));

      expect(rated.remainingIds).toEqual([]);
      expect(rated.currentId).toBeNull();
      expect(rated.history).toEqual([expect.objectContaining({ type, task: 'Question?', rating: 5 })]);
      expect(rated.ratingCount).toBe(1);
    },
  );

  it('retains game choices when following links back to a visited card', () => {
    const first = { ...item, type: ITEM_TYPES.choice, key: 'start', responses: [{ text: 'Go', value: 5, order: 0 }] };
    const second = { ...first, id: 1, key: 'next', task: 'Second?' };
    const initial = createInitialState('/game', { mode: 'game' }, [first, second], '', false, 1);
    const reducer = createAppReducer(initial);

    const forward = reducer(initial, respond({ rating: 5, response: 'Go', link: 'next' }));
    expect(forward.remainingIds).toEqual([0, 1]);
    expect(forward.currentId).toBe(1);

    const back = reducer(forward, respond({ rating: 5, response: 'Back', link: 'start' }));
    expect(back.remainingIds).toEqual([0, 1]);
    expect(back.currentId).toBe(0);
    expect(back.history.map(({ response }) => response)).toEqual(['Go', 'Back']);

    const same = reducer(back, respond({ rating: 5, response: 'Stay', link: 'start' }));
    expect(same.remainingIds).toEqual([0, 1]);
    expect(same.currentId).toBe(0);
  });

  it('retains a game choice when no link is provided', () => {
    const choice = { ...item, type: ITEM_TYPES.choice, responses: [{ text: 'Continue', value: 5, order: 0 }] };
    const second = { ...item, id: 1, task: 'Second?' };
    const initial = createInitialState('/game', { mode: 'game' }, [choice, second], '', false, 1);

    const rated = createAppReducer(initial)(initial, respond({ rating: 5, response: 'Continue' }));

    expect(rated.remainingIds).toEqual([0, 1]);
    expect(rated.currentId).toBe(1);
  });

  it('can link a single game choice back to itself', () => {
    const choice = { ...item, type: ITEM_TYPES.choice, key: 'start', responses: [{ text: 'Again', value: 5, order: 0 }] };
    const initial = createInitialState('/game', { mode: 'game' }, [choice], '', false, 1);

    const rated = createAppReducer(initial)(initial, respond({ rating: 5, response: 'Again', link: 'start' }));

    expect(rated.remainingIds).toEqual([0]);
    expect(rated.currentId).toBe(0);
  });

  it('jumps to a remaining card whose key matches a response link', () => {
    const second = { ...item, id: 1, key: 'next', task: 'Second?' };
    const third = { ...item, id: 2, key: 'later', task: 'Third?' };
    const initial = createInitialState('/science', { mode: 'list' }, [item, second, third], '', false, 1);
    const reducer = createAppReducer(initial);

    const linked = reducer(initial, respond({ rating: 5, response: 'Go', link: 'later' }));

    expect(linked.remainingIds).toEqual([1, 2]);
    expect(linked.currentId).toBe(2);
  });

  it('proceeds normally in non-game mode when a response link has no match', () => {
    const second = { ...item, id: 1, key: 'next', task: 'Second?' };
    const initial = createInitialState('/science', { mode: 'list' }, [item, second], '', false, 1);
    const reducer = createAppReducer(initial);

    const linked = reducer(initial, respond({ rating: 5, response: 'Missing', link: 'missing' }));

    expect(linked.remainingIds).toEqual([1]);
    expect(linked.currentId).toBe(1);
  });

  it('ends game mode when a response link has no match', () => {
    const choice = { ...item, type: ITEM_TYPES.choice, responses: [{ text: 'Missing', value: 5, order: 0 }] };
    const second = { ...item, id: 1, key: 'next', task: 'Second?' };
    const initial = createInitialState('/game', { mode: 'game' }, [choice, second], '', false, 1);
    const reducer = createAppReducer(initial);

    const linked = reducer(initial, respond({ rating: 5, response: 'Missing', link: 'missing' }));

    expect(linked.remainingIds).toEqual([]);
    expect(linked.currentId).toBeNull();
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
