import { ITEM_TYPES } from '../../helpers/constants';
import { countTextCharacters } from '../../utils/count-text-characters';
import { reset, respond, selectTopics, setCustomData, setScrollPosition, startDeck } from '../actions';
import { createInitialState } from '../helpers/create-initial-state';
import { createAppReducer } from './create-app-reducer';

describe('createAppReducer', () => {
  it('counts selected response links', () => {
    const choice = {
      ...item,
      type: ITEM_TYPES.choice,
      responses: [{ text: 'Continue', value: 5, order: 0 }],
    };
    const initial = createInitialState('/links', {}, [choice], '', false, 1);
    const reducer = createAppReducer(initial);

    const once = reducer(initial, respond({ rating: 4, link: 'ending' }));
    const twice = reducer(once, respond({ rating: 4, link: 'ending' }));

    expect(twice.responseLinkCounts).toEqual({ ending: 2 });
  });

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
    expect(rated.history).toEqual([expect.objectContaining({ task: 'Second?', rating: 4 })]);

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

  it('completes hunt cards on rating 1 and ends when all remaining cards are rated 5', () => {
    const second = { ...item, id: 1, task: 'Second?' };
    const third = { ...item, id: 2, task: 'Third?' };
    const initial = createInitialState('/hunt', { mode: 'hunt' }, [item, second, third], '', false, 1);
    const reducer = createAppReducer(initial);

    const found = reducer(initial, respond({ itemId: 0, rating: 5 }));
    const rejected = reducer(found, respond({ itemId: 1, rating: 1 }));
    const ended = reducer(rejected, respond({ itemId: 2, rating: 5 }));

    expect(found.remainingIds).toEqual([0, 1, 2]);
    expect(found.items[0].rating).toBe(5);
    expect(rejected.remainingIds).toEqual([0, 2]);
    expect(ended.remainingIds).toEqual([]);
    expect(ended.currentId).toBeNull();
    expect(ended.items.filter(({ rating }) => rating === 5).map(({ task }) => task)).toEqual(['Question?', 'Third?']);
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
    expect(rated.completedCharCount).toBe(countTextCharacters(second.task));
  });

  it.each(['book', 'game'])('does not add history in %s mode and preserves previous entries', (mode) => {
    const initial = createInitialState(`/${mode}`, { mode }, [item], '', false, 1);
    initial.history = [{ time: 1, type: 'task', topic: 'Earlier', task: 'Previous', rating: 3 }];

    const rated = createAppReducer(initial)(initial, respond({ rating: 5, response: 'Answer' }));

    expect(rated.history).toEqual(initial.history);
    expect(rated.ratingCount).toBe(1);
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
      expect(rated.history).toEqual([]);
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
    expect(back.history).toEqual([]);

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
    const choice = {
      ...item,
      type: ITEM_TYPES.choice,
      key: 'start',
      responses: [{ text: 'Again', value: 5, order: 0 }],
    };
    const initial = createInitialState('/game', { mode: 'game' }, [choice], '', false, 1);

    const rated = createAppReducer(initial)(initial, respond({ rating: 5, response: 'Again', link: 'start' }));

    expect(rated.remainingIds).toEqual([0]);
    expect(rated.currentId).toBe(0);
  });

  it('does not assign a new first-card default after sorting an explicitly ordered first card', () => {
    const first = { ...item, topic: 'Story', task: 'Zebra', order: 5 };
    const second = { ...item, id: 1, topic: 'Story', task: 'Apple' };
    const initial = createInitialState('/game', { mode: 'game' }, [first, second]);
    const started = createAppReducer(initial)(initial, startDeck());

    expect(started.deckConfig.ordered).toBeUndefined();
    expect(started.items.map(({ task, order }) => ({ task, order }))).toEqual([
      { task: 'Apple', order: undefined },
      { task: 'Zebra', order: 5 },
    ]);
  });

  it('only assigns game defaults to new topics when custom cards are added', () => {
    const first = { ...item, topic: 'Story', task: 'Zebra', order: 5 };
    const initial = createInitialState('/game', { mode: 'game' }, [first]);
    const started = createAppReducer(initial)(
      initial,
      startDeck({
        customData: 'custom',
        parsedCustomData: [
          {},
          { topic: 'Story', task: 'Apple' },
          { topic: 'New', task: 'Zebra' },
          { topic: 'New', task: 'Apple' },
        ],
      }),
    );

    expect(
      started.items
        .map(({ task, topic, order }) => ({ task, topic, order }))
        .sort((a, b) => a.topic.localeCompare(b.topic) || a.task.localeCompare(b.task)),
    ).toEqual([
      { task: 'Apple', topic: 'New', order: undefined },
      { task: 'Zebra', topic: 'New', order: -1 },
      { task: 'Apple', topic: 'Story', order: undefined },
      { task: 'Zebra', topic: 'Story', order: 5 },
    ]);
  });

  it('does not reassign the topicless game default to custom cards on start', () => {
    const initial = createInitialState('/game', { mode: 'game' }, [
      { ...item, topic: '', task: 'First', order: 5 },
      { ...item, id: 1, topic: '', task: 'Second' },
    ]);
    const started = createAppReducer(initial)(
      initial,
      startDeck({
        customData: 'custom',
        parsedCustomData: [{}, { task: 'Custom' }],
      }),
    );

    expect(Object.fromEntries(started.items.map(({ task, order }) => [task, order]))).toEqual({
      First: 5,
      Second: undefined,
      Custom: undefined,
    });
  });

  it('preserves the game card order when advancing past the last card without a link', () => {
    const randomSpy = vi.spyOn(Math, 'random').mockReturnValue(0.99);
    try {
      const first = {
        ...item,
        type: ITEM_TYPES.choice,
        task: 'First',
        responses: [{ text: 'Go', value: 5, order: 0 }],
      };
      const second = { ...first, id: 1, task: 'Zulu' };
      const third = { ...first, id: 2, task: 'Alpha', key: 'last' };
      const initial = createInitialState('/game', { mode: 'game' }, [first, second, third], '', false, 1);
      const reducer = createAppReducer(initial);
      const last = reducer(initial, respond({ rating: 5, link: 'last' }));
      const wrapped = reducer(last, respond({ rating: 5 }));

      expect(wrapped.items.map(({ task }) => task)).toEqual(['First', 'Zulu', 'Alpha']);
      expect(wrapped.remainingIds).toEqual(initial.remainingIds);
      expect(wrapped.currentId).toBe(initial.currentId);
    } finally {
      randomSpy.mockRestore();
    }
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

  it('still follows a game link into another topic when there is no local match', () => {
    const first = {
      ...item,
      type: ITEM_TYPES.choice,
      topic: 'Alpha',
      order: -2,
      responses: [{ text: 'Go', value: 5, order: 0, link: 'next' }],
    };
    const second = { ...item, id: 1, topic: 'Beta', key: 'next', task: 'Destination' };
    const initial = createInitialState('/game', { mode: 'game' }, [first, second], '', false, 1);
    const linked = createAppReducer(initial)(initial, respond({ rating: 5, response: 'Go', link: 'next' }));

    expect(linked.items.find(({ id }) => id === linked.currentId)?.task).toBe('Destination');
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

  it('keeps all locked cards selected even with a stale selection or selection action', () => {
    const initial = createInitialState('/locked', { mode: 'game', locked: true }, [
      item,
      { ...item, id: 1, topic: '', task: 'Topicless' },
      { ...item, id: 2, topic: 'Other', task: 'Another' },
    ]);
    initial.selectedTopics = [];
    const reducer = createAppReducer(initial);

    const selected = reducer(initial, selectTopics([]));
    expect(selected.selectedTopics).toEqual(expect.arrayContaining(['Science', 'Topicless', 'Other']));

    const started = reducer(initial, startDeck());
    expect(started.items).toHaveLength(3);
    expect(started.selectedTopics).toEqual(expect.arrayContaining(['Science', 'Topicless', 'Other']));
    expect(started.remainingIds).toHaveLength(3);
  });
});
