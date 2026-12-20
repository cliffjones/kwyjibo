import { createTaskItem } from '../../helpers/create-task-item';
import { parseFileData } from '../../helpers/parse-file-data';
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

  it('keeps result items out of the card rotation and sorts them by descending score', () => {
    const createItem = (id: number, task: string, score?: number) => ({
      id,
      type: 'result',
      topic: '',
      task,
      solution: '',
      responses: [],
      rating: 0,
      ...(score == null ? {} : { score }),
    });
    const state = createInitialState('/results', {}, [
      {
        ...createItem(-1, 'Question'),
        type: 'simple',
      },
      createItem(0, 'Medium', 50),
      createItem(1, 'Unset'),
      createItem(2, 'High', 100),
    ]);

    expect(state.items.map(({ task }) => task)).toEqual(['Question']);
    expect(state.remainingIds).toEqual([0]);
    expect(state.resultItems?.map(({ task }) => task)).toEqual(['High', 'Medium', 'Unset']);
  });

  it('randomizes result items with equal scores', () => {
    const random = vi.spyOn(Math, 'random').mockReturnValueOnce(0.75).mockReturnValueOnce(0.25);
    try {
      const state = createInitialState('/results', {}, [
        { id: 0, type: 'result', topic: '', task: 'First', solution: '', responses: [], rating: 0, score: 50 },
        { id: 1, type: 'result', topic: '', task: 'Second', solution: '', responses: [], rating: 0, score: 50 },
      ]);

      expect(state.resultItems?.map(({ task }) => task)).toEqual(['Second', 'First']);
    } finally {
      random.mockRestore();
    }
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

  it('enables binary and ordered modes automatically for book decks', () => {
    expect(createInitialState('/book', { mode: 'book' }).deckConfig).toMatchObject({
      mode: 'book',
      binary: true,
      ordered: true,
    });
  });

  it('preserves file order for loaded book cards without explicit orders', () => {
    const state = createInitialState('/book', { mode: 'book' }, [
      { id: 0, type: 'simple', topic: '', task: 'Zulu', solution: '', responses: [], rating: 0 },
      { id: 1, type: 'simple', topic: '', task: 'Alpha', solution: '', responses: [], rating: 0 },
    ]);

    expect(state.items.map(({ task, order }) => ({ task, order }))).toEqual([
      { task: 'Zulu', order: 1 },
      { task: 'Alpha', order: 2 },
    ]);
  });

  it('defaults the first game card in each topic to order -1 without enabling ordered mode', () => {
    const state = createInitialState(
      '/game', { mode: 'game', binary: false, ordered: false }, [], '', false, 1, 0, 0, undefined,
      [
        {},
        { topic: 'Zulu', task: 'Zebra' },
        { topic: 'Zulu', task: 'Apple' },
        { topic: 'Alpha', task: 'Next topic' },
      ],
    );

    expect(state.deckConfig).toMatchObject({ mode: 'game', binary: true, ordered: false });
    expect(state.items.map(({ task, order }) => ({ task, order })).sort((a, b) => a.task.localeCompare(b.task))).toEqual([
      { task: 'Apple', order: undefined },
      { task: 'Next topic', order: -1 },
      { task: 'Zebra', order: -1 },
    ]);
    expect(['Next topic', 'Zebra']).toContain(state.items[state.currentId ?? -1]?.task);
  });

  it('does not let a result item affect game card ordering', () => {
    const state = createInitialState(
      '/game', { mode: 'game', ordered: false }, [], '', false, 1, 0, 0, undefined,
      [
        {},
        { type: 'result', topic: 'Story', task: 'Ending' },
        { topic: 'Story', task: 'First card' },
      ],
    );

    expect(state.items[0]).toMatchObject({ task: 'First card', order: -1 });
    expect(state.resultItems?.[0].task).toBe('Ending');
    expect(state.resultItems?.[0].order).toBeUndefined();
  });

  it.each([false, true])('defaults only the first topicless game card when ordered is %s', (ordered) => {
    const state = createInitialState('/game', { mode: 'game', ordered }, [], '', false, 1, 0, 0, undefined, [
      {},
      { task: 'First' },
      { task: 'Second' },
      { topic: 'Named', task: 'Named first' },
      { task: 'Third', order: 4 },
    ]);

    expect(Object.fromEntries(state.items.map(({ task, order }) => [task, order]))).toEqual({
      First: -1,
      Second: ordered ? 2 : undefined,
      'Named first': -1,
      Third: 4,
    });
  });

  it.each([
    ['line format', '{mode: game}\n\nZebra\n\nApple\n\nBanana'],
    ['JSON format', '[{mode: game}, {task: Zebra}, {task: Apple}, {task: Banana}]'],
  ])('preserves the first topicless card from %s through deck start', (_format, data) => {
    const [config, ...cards] = parseFileData(data);
    const loaded = cards.map((card, index) => createTaskItem(card, index));
    const initial = createInitialState('/game', config, loaded);
    const started = createInitialState('/game', config, initial.items, '', false, 1, 0, 0, undefined, [{}], [], true);

    expect(started.items[started.currentId ?? -1].task).toBe('Zebra');
    expect(started.items.filter(({ order }) => order === -1).map(({ task }) => task)).toEqual(['Zebra']);
  });

  it('shuffles cards across topics with equal chances for the lowest-order starting cards', () => {
    const randomSpy = vi.spyOn(Math, 'random');
    try {
      const counts: Record<string, number> = { Alpha: 0, Beta: 0, Zulu: 0 };
      for (let first = 0; first < 4; first++) {
        for (let second = 0; second < 3; second++) {
          for (let third = 0; third < 2; third++) {
            randomSpy.mockReset()
              .mockReturnValueOnce((first + 0.5) / 4)
              .mockReturnValueOnce((second + 0.5) / 3)
              .mockReturnValueOnce((third + 0.5) / 2);
            const state = createInitialState('/game', { mode: 'game' }, [], '', false, 1, 0, 0, undefined, [
              {},
              { topic: 'Alpha', task: 'First Alpha' },
              { topic: 'Alpha', task: 'Later Alpha' },
              { topic: 'Beta', task: 'First Beta' },
              { topic: 'Zulu', task: 'First Zulu' },
            ]);
            expect(state.items.map(({ order }) => order ?? 0)).toEqual([-1, -1, -1, 0]);
            expect(state.currentId).toBe(state.items[0].id);
            counts[state.items[0].topic]++;
          }
        }
      }
      expect(counts).toEqual({ Alpha: 8, Beta: 8, Zulu: 8 });
    } finally {
      randomSpy.mockRestore();
    }
  });

  it('respects explicit lower orders and ordered game mode', () => {
    const randomSpy = vi.spyOn(Math, 'random').mockReturnValue(0.99);
    try {
      const data = [
        {},
        { topic: 'Zulu', task: 'First Zulu', order: -3 },
        { topic: 'Alpha', task: 'First Alpha' },
      ] as const;
      const unordered = createInitialState('/game', { mode: 'game' }, [], '', false, 1, 0, 0, undefined, [...data]);
      expect(unordered.items[unordered.currentId ?? -1].topic).toBe('Zulu');

      const ordered = createInitialState('/game', { mode: 'game', ordered: true }, [], '', false, 1, 0, 0, undefined, [
        {},
        { topic: 'Alpha', task: 'First Alpha' },
        { topic: 'Zulu', task: 'First Zulu' },
      ]);
      expect(ordered.items[ordered.currentId ?? -1].topic).toBe('Alpha');
    } finally {
      randomSpy.mockRestore();
    }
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

  it.each(['list', 'table', 'search'])('deterministically sorts %s mode items', (mode) => {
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
