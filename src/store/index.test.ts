import { ITEM_TYPES } from '../helpers/constants';
import * as dataModule from '../helpers/load-items';
import { createInitialState } from './helpers/create-initial-state';
import { getStorageKey } from './helpers/get-storage-key';
import { createAppStore } from './index';
import { respond, setCustomData, setLightMode, setMosaicTile, startDeck } from './actions';

describe('app store', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('persists independent app state for each route', () => {
    window.localStorage.setItem(
      'kwyjibo',
      JSON.stringify({
        sourcePath: '/science',
        configData: {},
        items: [],
        customData: 'legacy shared deck',
        lightMode: false,
        initializing: true,
        startTime: 0,
        ratingTotal: 0,
        ratingCount: 0,
        selectedTopics: [],
        remainingIds: [],
        currentId: null,
      }),
    );

    const scienceStore = createAppStore('/science');
    expect(scienceStore.getState().kwyjibo.customData).toBe('');
    expect(scienceStore.getState().lightMode).toBe(false);
    scienceStore.dispatch(setCustomData('Science-specific deck'));
    scienceStore.dispatch(setLightMode(true));

    const mathStore = createAppStore('/math');
    expect(mathStore.getState().kwyjibo.customData).toBe('');
    expect(mathStore.getState().lightMode).toBe(true);
    mathStore.dispatch(setCustomData('Math-specific deck'));

    const restoredScienceStore = createAppStore('/science');
    expect(restoredScienceStore.getState().kwyjibo.customData).toBe('Science-specific deck');
    expect(restoredScienceStore.getState().lightMode).toBe(true);

    const restoredMathStore = createAppStore('/math');
    expect(restoredMathStore.getState().kwyjibo.customData).toBe('Math-specific deck');
    expect(restoredMathStore.getState().lightMode).toBe(true);
  });

  it('preserves older saved states without scroll positions', () => {
    const { scrollPositions: _, ...legacy } = createInitialState('/science');
    window.localStorage.setItem(
      getStorageKey('/science'),
      JSON.stringify({
        ...legacy,
        customData: 'Saved deck',
        history: [{ time: 1, type: 'simple', topic: '', task: 'Done', rating: 5 }],
      }),
    );

    const state = createAppStore('/science', {}, []).getState().kwyjibo;
    expect(state.customData).toBe('Saved deck');
    expect(state.history).toHaveLength(1);
  });

  it('migrates the current route theme once without losing its saved deck', () => {
    const legacy = { ...createInitialState('/science'), customData: 'Saved deck', lightMode: true };
    window.localStorage.setItem(getStorageKey('/science'), JSON.stringify(legacy));
    window.localStorage.setItem('kwyjibo', JSON.stringify({ tokens: ['abc'], pointBalance: 2 }));

    const store = createAppStore('/science');
    expect(store.getState().lightMode).toBe(true);
    expect(store.getState().kwyjibo.customData).toBe('Saved deck');
    expect(store.getState().kwyjibo).not.toHaveProperty('lightMode');
    expect(JSON.parse(window.localStorage.getItem('kwyjibo') ?? '{}')).toMatchObject({
      lightMode: true,
      tokens: ['abc'],
      pointBalance: 2,
    });
    expect(JSON.parse(window.localStorage.getItem(getStorageKey('/science')) ?? '{}')).not.toHaveProperty('lightMode');
    expect(createAppStore('/other').getState().lightMode).toBe(true);
  });

  it('prefers the global theme over a conflicting legacy route theme', () => {
    window.localStorage.setItem('kwyjibo', JSON.stringify({ lightMode: false }));
    window.localStorage.setItem(
      getStorageKey('/science'),
      JSON.stringify({
        ...createInitialState('/science'),
        customData: 'Saved deck',
        lightMode: true,
      }),
    );

    const store = createAppStore('/science');
    expect(store.getState().lightMode).toBe(false);
    expect(store.getState().kwyjibo.customData).toBe('Saved deck');
  });

  it('retains the legacy theme if writing the global preference fails', () => {
    window.localStorage.setItem(
      getStorageKey('/science'),
      JSON.stringify({
        ...createInitialState('/science'),
        customData: 'Saved deck',
        lightMode: true,
      }),
    );
    const originalSetItem = Storage.prototype.setItem;
    const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (this: Storage, key, value) {
      if (key === 'kwyjibo') {
        throw new Error('disk full');
      }
      return originalSetItem.call(this, key, value);
    });

    const store = createAppStore('/science', {}, []);
    expect(store.getState().lightMode).toBe(true);
    expect(JSON.parse(window.localStorage.getItem(getStorageKey('/science')) ?? '{}')).toMatchObject({
      customData: 'Saved deck',
      lightMode: true,
    });
    setItem.mockRestore();
    expect(createAppStore('/science', {}, []).getState().lightMode).toBe(true);
  });

  it('defaults to dark when the current route has no legacy preference', () => {
    window.localStorage.setItem(
      getStorageKey('/other'),
      JSON.stringify({
        ...createInitialState('/other'),
        lightMode: true,
      }),
    );
    expect(createAppStore('/new').getState().lightMode).toBe(false);
    expect(createAppStore('/other').getState().lightMode).toBe(false);
  });

  it('preserves history when the route differs only by trailing slashes', () => {
    const store = createAppStore('/science', {}, [
      {
        id: 0,
        type: ITEM_TYPES.flash,
        topic: 'Science',
        task: 'Question?',
        solution: 'Answer.',
        responses: [],
        rating: 0,
      },
    ]);
    store.dispatch(respond({ rating: 4 }));
    const history = store.getState().kwyjibo.history;

    const trailingSlashStore = createAppStore('/science/');
    expect(trailingSlashStore.getState().kwyjibo.history).toEqual(history);

    const originalPathStore = createAppStore('/science');
    expect(originalPathStore.getState().kwyjibo.history).toEqual(history);
  });

  it('initializes root-level tokens independently from the route state', () => {
    const store = createAppStore('/science', {}, [], ['alpha', 'beta']);

    expect(store.getState().tokens).toEqual(['alpha', 'beta']);
    expect(store.getState().kwyjibo.sourcePath).toBe('/science');
  });

  it('shares mosaic state across route-scoped stores', () => {
    const items = [
      {
        id: 0,
        type: ITEM_TYPES.flash,
        topic: 'Science',
        task: 'Question?',
        solution: 'Answer.',
        responses: [],
        rating: 0,
      },
    ];
    const firstStore = createAppStore('/science', {}, items);
    firstStore.dispatch(setMosaicTile({ tileKey: '0,0', colorOptions: ['#112233'] }));
    const mosaic = firstStore.getState().mosaic;

    const secondStore = createAppStore('/math', {}, items);
    expect(secondStore.getState().mosaic).toEqual(mosaic);

    secondStore.dispatch(setMosaicTile({ tileKey: '1,0', colorOptions: ['#445566'] }));
    expect(createAppStore('/science').getState().mosaic).toEqual(secondStore.getState().mosaic);
  });

  it('tracks and persists root progress when an item is rated', () => {
    vi.useFakeTimers();

    try {
      vi.setSystemTime(new Date('2024-01-01T00:00:00Z'));
      const store = createAppStore('/science', {}, [
        {
          id: 0,
          type: ITEM_TYPES.flash,
          topic: 'Science',
          task: 'Question?',
          solution: 'Answer.',
          responses: [],
          rating: 0,
        },
      ]);

      store.dispatch(respond({ rating: 4 }));

      expect(store.getState().pointBalance).toBe(0.4);
      expect(store.getState().streakStart).toBe(Date.now());
      expect(store.getState().streakEnd).toBe(Date.now());
      expect(JSON.parse(window.localStorage.getItem('kwyjibo') ?? '{}')).toMatchObject({
        pointBalance: 0.4,
        streakStart: Date.now(),
        streakEnd: Date.now(),
      });

      const streakStart = store.getState().streakStart;
      vi.setSystemTime(new Date('2024-01-03T00:00:00.001Z'));
      store.dispatch(respond({ rating: 1 }));

      expect(store.getState().pointBalance).toBe(0.5);
      expect(store.getState().streakStart).toBe(Date.now());
      expect(store.getState().streakEnd).toBe(Date.now());
      expect(store.getState().streakStart).not.toBe(streakStart);
      expect(createAppStore('/math').getState()).toMatchObject({
        pointBalance: 0.5,
        streakStart: Date.now(),
        streakEnd: Date.now(),
      });
    } finally {
      vi.useRealTimers();
    }
  });

  it('does not change progress for invalid ratings or when no item is active', () => {
    const store = createAppStore('/test', {}, [
      {
        id: 0,
        type: ITEM_TYPES.flash,
        topic: 'Science',
        task: 'Question?',
        solution: 'Answer.',
        responses: [],
        rating: 0,
      },
    ]);

    const initialState = store.getState();
    store.dispatch(respond({ rating: 0 }));
    store.dispatch(respond({ rating: 6 }));
    expect(store.getState()).toEqual(initialState);

    store.dispatch(respond({ rating: 5 }));
    expect(store.getState().kwyjibo.currentId).toBeNull();
    const completedState = store.getState();
    store.dispatch(respond({ rating: 5 }));
    expect(store.getState()).toEqual(completedState);
  });

  it('only updates mosaic tiles when enough points are available', () => {
    const store = createAppStore('/test', {}, [
      {
        id: 0,
        type: ITEM_TYPES.flash,
        topic: 'Science',
        task: 'First?',
        solution: 'Answer.',
        responses: [],
        rating: 0,
      },
      {
        id: 1,
        type: ITEM_TYPES.flash,
        topic: 'Science',
        task: 'Second?',
        solution: 'Answer.',
        responses: [],
        rating: 0,
      },
    ]);

    const initialMosaic = store.getState().mosaic;
    store.dispatch(setMosaicTile({ tileKey: '0,0', colorOptions: ['#112233'] }));
    expect(store.getState().mosaic).toEqual(initialMosaic);
    expect(store.getState().pointBalance).toBe(0);

    store.dispatch(respond({ rating: 5 }));
    store.dispatch(respond({ rating: 5 }));
    expect(store.getState().pointBalance).toBe(1);
    store.dispatch(setMosaicTile({ tileKey: '0,0', colorOptions: ['#112233'] }));
    expect(store.getState().mosaic.tiles['0,0']).toBe(initialMosaic.currentColor);
    expect(store.getState().pointBalance).toBe(0);
  });

  it('keeps streakStart and updates streakEnd when a rating occurs within 48 hours', () => {
    vi.useFakeTimers();

    try {
      vi.setSystemTime(new Date('2024-01-01T00:00:00Z'));
      const store = createAppStore('/active', {}, [
        {
          id: 0,
          type: ITEM_TYPES.flash,
          topic: 'Science',
          task: 'Question?',
          solution: 'Answer.',
          responses: [],
          rating: 0,
        },
      ]);
      store.dispatch(respond({ rating: 2 }));
      const streakStart = store.getState().streakStart;

      vi.setSystemTime(new Date('2024-01-03T00:00:00Z'));
      store.dispatch(respond({ rating: 3 }));

      expect(store.getState().streakStart).toBe(streakStart);
      expect(store.getState().streakEnd).toBe(Date.now());
    } finally {
      vi.useRealTimers();
    }
  });

  it('checks streakEnd rather than streakStart when continuing a streak', () => {
    vi.useFakeTimers();

    try {
      vi.setSystemTime(new Date('2024-01-01T00:00:00Z'));
      const store = createAppStore('/ongoing-streak', {}, [
        {
          id: 0,
          type: ITEM_TYPES.flash,
          topic: 'Science',
          task: 'Question?',
          solution: 'Answer.',
          responses: [],
          rating: 0,
        },
      ]);
      store.dispatch(respond({ rating: 2 }));
      const streakStart = store.getState().streakStart;

      vi.setSystemTime(new Date('2024-01-02T00:00:00Z'));
      store.dispatch(respond({ rating: 2 }));
      vi.setSystemTime(new Date('2024-01-04T00:00:00Z'));
      store.dispatch(respond({ rating: 2 }));

      expect(store.getState().streakStart).toBe(streakStart);
      expect(store.getState().streakEnd).toBe(Date.now());
    } finally {
      vi.useRealTimers();
    }
  });

  it('clears an expired streak on store initialization', () => {
    vi.useFakeTimers();

    try {
      vi.setSystemTime(new Date('2024-01-04T00:00:00.001Z'));
      window.localStorage.setItem(
        'kwyjibo',
        JSON.stringify({
          streakStart: new Date('2024-01-01T00:00:00Z').getTime(),
          streakEnd: new Date('2024-01-02T00:00:00Z').getTime(),
        }),
      );

      const store = createAppStore('/expired-streak');

      expect(store.getState().streakStart).toBe(0);
      expect(store.getState().streakEnd).toBe(new Date('2024-01-02T00:00:00Z').getTime());
    } finally {
      vi.useRealTimers();
    }
  });

  it('resets the deck timer when starting a new deck', () => {
    vi.useFakeTimers();

    try {
      vi.setSystemTime(new Date('2024-01-01T00:00:00Z'));
      const store = createAppStore('/test');
      const initialStartTime = store.getState().kwyjibo.startTime;

      vi.setSystemTime(new Date('2024-01-01T00:05:00Z'));
      store.dispatch(setCustomData('# Test\n\nQuestion one?\nAnswer one.'));
      store.dispatch(startDeck());

      expect(store.getState().kwyjibo.startTime).toBe(Date.now());
      expect(store.getState().kwyjibo.startTime).not.toBe(initialStartTime);
    } finally {
      vi.useRealTimers();
    }
  });

  it('advances to the next card when the current item is mastered', () => {
    const store = createAppStore('/test');
    store.dispatch(
      setCustomData(
        '# Test\n\nQuestion one?\nAnswer one.\n\nQuestion two?\nAnswer two.\n\nQuestion three?\nAnswer three.',
      ),
    );
    store.dispatch(startDeck());

    store.dispatch(respond({ rating: 5 }));
    expect(store.getState().kwyjibo.currentId).toBe(1);

    store.dispatch(respond({ rating: 5 }));
    expect(store.getState().kwyjibo.currentId).toBe(2);
    expect(store.getState().kwyjibo.remainingIds).toEqual([2]);
  });

  it('records each rating and persists quiz responses in history', () => {
    vi.useFakeTimers();

    try {
      vi.setSystemTime(new Date('2024-01-01T00:00:00Z'));
      const store = createAppStore('/history');
      store.dispatch(setCustomData('# Science\n\nWhich answer?\nCorrect\nIncorrect'));
      store.dispatch(startDeck());

      store.dispatch(respond({ rating: 1, response: 'Incorrect' }));

      const history = store.getState().kwyjibo.history;
      expect(history).toEqual([
        {
          time: Date.now(),
          type: ITEM_TYPES.choice,
          topic: 'Science',
          task: 'Which answer?',
          response: 'Incorrect',
          rating: 1,
        },
      ]);
      expect(JSON.parse(window.localStorage.getItem(getStorageKey('/history')) ?? 'null').history).toEqual(history);
    } finally {
      vi.useRealTimers();
    }
  });

  it('preserves history when starting another deck', () => {
    const store = createAppStore('/history');
    store.dispatch(setCustomData('# Science\n\nQuestion?\nAnswer.'));
    store.dispatch(startDeck());
    store.dispatch(respond({ rating: 3 }));

    const history = store.getState().kwyjibo.history;
    store.dispatch(startDeck());

    expect(store.getState().kwyjibo.history).toEqual(history);
    expect(store.getState().kwyjibo.history[0]).not.toHaveProperty('response');
  });

  it('preserves mosaic colors when starting another deck', () => {
    const store = createAppStore('/mosaic');
    store.dispatch(setMosaicTile({ tileKey: '0,0', colorOptions: ['#112233'] }));
    const mosaic = store.getState().mosaic;

    store.dispatch(startDeck({ customData: '# Science\n\nQuestion?\nAnswer.' }));

    expect(store.getState().mosaic).toEqual(mosaic);
  });

  it('reloads remote data when persisted state has no active deck', async () => {
    const loadItemsSpy = vi
      .spyOn(dataModule, 'loadItems')
      .mockResolvedValue([
        {},
        { topic: 'Science', task: 'Question?', solution: 'Answer', responses: [], id: 0, type: 'task', rating: 0 },
      ]);

    window.localStorage.setItem(
      'kwyjibo:test',
      JSON.stringify({
        sourcePath: '/test',
        configData: { title: 'Saved state' },
        items: [],
        customData: '',
        lightMode: false,
        initializing: false,
        startTime: 0,
        ratingTotal: 0,
        ratingCount: 0,
        selectedTopics: [],
        remainingIds: [],
        currentId: null,
        history: [],
      }),
    );

    const store = createAppStore('/test');

    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(loadItemsSpy).toHaveBeenCalledWith('/test', []);
    expect(store.getState().kwyjibo.currentId).toBe(0);
  });

  it('reuses loaded route data when restoring an inactive session', () => {
    const previous = createAppStore('/return');
    previous.dispatch(setCustomData('Saved custom data'));
    previous.dispatch(setLightMode(true));
    const loadItemsSpy = vi.spyOn(dataModule, 'loadItems');
    const item = { topic: 'Science', task: 'New?', solution: 'Answer', responses: [], id: 0, type: 'task', rating: 0 };

    const store = createAppStore('/return', { title: 'Fresh' }, [item], []);

    expect(loadItemsSpy).not.toHaveBeenCalled();
    expect(store.getState().kwyjibo).toMatchObject({
      configData: { title: 'Fresh' },
      items: [expect.objectContaining({ task: 'New?' })],
      customData: 'Saved custom data',
      initializing: true,
    });
    expect(store.getState().lightMode).toBe(true);
    loadItemsSpy.mockRestore();
  });
});
