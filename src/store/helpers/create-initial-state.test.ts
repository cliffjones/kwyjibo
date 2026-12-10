import { createInitialState } from './create-initial-state';

describe('createInitialState', () => {
  it('preserves loaded config data in app state', () => {
    const deckConfig = {
      homeMessage: 'Home',
      startButton: 'Begin',
      ratingLabel5: 'Excellent',
      resultsMessage: 'Results',
    };

    expect(createInitialState('/test', deckConfig).deckConfig).toEqual({ ...deckConfig, mode: 'shuffle' });
  });

  it('sorts loaded items and assigns stable ids', () => {
    const state = createInitialState('/test', {}, [
      {
        id: 99,
        type: 'task',
        topic: 'Zulu',
        task: 'Second question?',
        solution: 'Second answer.',
        responses: [],
        rating: 0,
      },
      {
        id: 98,
        type: 'task',
        topic: 'Alpha',
        task: 'First question?',
        solution: 'First answer.',
        responses: [],
        rating: 0,
      },
    ]);

    expect([...state.items.map(({ task }) => task)].sort()).toEqual(['First question?', 'Second question?']);
    expect(state.items.map(({ id }) => id)).toEqual([0, 1]);
    expect(state.remainingIds).toEqual([0, 1]);
    expect(state.currentId).toBe(0);
  });

  it('merges custom deck data when the app is no longer initializing', () => {
    const parsedCustomData = [
      { title: 'Custom deck' },
      { task: 'Custom question?', solution: 'Custom answer.' },
    ] as any;

    const state = createInitialState('/test', {}, [], '', false, 123, 3, 2, undefined, parsedCustomData);

    expect(state.deckConfig).toEqual({ title: 'Custom deck', mode: 'shuffle' });
    expect(state.startTime).toBe(123);
    expect(state.items).toHaveLength(1);
    expect(state.items[0]).toMatchObject({ task: 'Custom question?', solution: 'Custom answer.' });
    expect(state.currentId).toBe(0);
  });

  it('enables binary mode automatically for book decks', () => {
    expect(createInitialState('/book', { mode: 'book' }).deckConfig).toMatchObject({
      mode: 'book',
      binary: true,
    });
  });

  it('forces binary and ordered mode for game decks and preserves their input order', () => {
    const state = createInitialState(
      '/game', { mode: 'game', binary: false, ordered: false }, [], '', false, 1, 0, 0, undefined,
      [
        {},
        { topic: 'Zulu', task: 'Zebra' },
        { topic: 'Zulu', task: 'Apple' },
        { topic: 'Alpha', task: 'Next topic' },
      ],
    );

    expect(state.deckConfig).toMatchObject({ mode: 'game', binary: true, ordered: true });
    expect(state.items.map(({ task }) => task)).toEqual(['Zebra', 'Apple', 'Next topic']);
    expect(state.items[state.currentId ?? -1]?.task).toBe('Zebra');
  });

  it('applies ordering when the final merged config enables it', () => {
    const state = createInitialState('/ordered', { ordered: true, mode: 'list' }, [
      {
        id: 0,
        type: 'task',
        topic: 'First',
        task: 'One',
        solution: '',
        responses: [],
        rating: 0,
      },
      {
        id: 1,
        type: 'task',
        topic: 'First',
        task: 'Explicit',
        solution: '',
        responses: [],
        rating: 0,
        order: 5,
      },
      {
        id: 2,
        type: 'task',
        topic: 'Second',
        task: 'One again',
        solution: '',
        responses: [],
        rating: 0,
      },
    ]);

    expect(state.items.map(({ topicOrder, order }) => ({ topicOrder, order }))).toEqual([
      { topicOrder: 1, order: 1 },
      { topicOrder: 1, order: 5 },
      { topicOrder: 2, order: 1 },
    ]);
  });

  it.each(['list', 'table', 'search', 'book'])('deterministically sorts %s mode items', (mode) => {
    const state = createInitialState('/ordered', { mode }, [
      {
        id: 0,
        type: 'task',
        topic: 'Zulu',
        task: 'Last',
        solution: '',
        responses: [],
        rating: 0,
      },
      {
        id: 1,
        type: 'task',
        topic: 'Beta',
        topicOrder: 2,
        task: 'Third',
        solution: '',
        responses: [],
        rating: 0,
        order: 2,
      },
      {
        id: 2,
        type: 'task',
        topic: 'Alpha',
        topicOrder: 1,
        task: 'Second',
        solution: '',
        responses: [],
        rating: 0,
        order: 1,
      },
      {
        id: 3,
        type: 'task',
        topic: 'Alpha',
        topicOrder: 1,
        task: 'First',
        solution: '',
        responses: [],
        rating: 0,
      },
    ]);

    expect(state.items.map(({ task }) => task)).toEqual(['Last', 'First', 'Second', 'Third']);
  });

  it.each(['shuffle', 'quiz'])('uses ordered ratings to prioritize %s mode items', (mode) => {
    const state = createInitialState('/ordered', { mode }, [
      {
        id: 0,
        type: 'task',
        topic: 'Zulu',
        topicOrder: -100,
        task: 'Unordered',
        solution: '',
        responses: [],
        rating: 0,
      },
      {
        id: 1,
        type: 'task',
        topic: 'Alpha',
        topicOrder: -200,
        task: 'Later',
        solution: '',
        responses: [],
        rating: 0,
        order: 7,
      },
      {
        id: 2,
        type: 'task',
        topic: 'Middle',
        topicOrder: 999,
        task: 'First',
        solution: '',
        responses: [],
        rating: 0,
        order: -7,
      },
    ]);

    expect(state.items.map(({ task }) => task)).toEqual(['First', 'Unordered', 'Later']);
  });
});
