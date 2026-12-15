import { ITEM_TYPES } from '../../helpers/constants';
import { respond, setMosaicTile } from '../actions';
import { TILES_PER_ACTION } from '../constants';
import { createInitialState } from '../helpers/create-initial-state';
import { createRootReducer } from './create-root-reducer';

describe('createRootReducer', () => {
  const item = {
    id: 0,
    type: ITEM_TYPES.flash,
    topic: 'Science',
    task: 'Question?',
    solution: 'Answer',
    responses: [],
    rating: 0,
  };
  const mosaic = { tiles: {}, currentColor: '#112233', colorOptions: ['#112233'] };

  afterEach(() => {
    vi.useRealTimers();
  });

  it('coordinates ratings with point and streak updates', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2024-01-01T00:00:00Z'));
    const reducer = createRootReducer(
      createInitialState('/test', {}, [item]),
      mosaic,
      { pointBalance: 0, streakStart: 0, streakEnd: 0 },
      ['token'],
      false,
    );
    const initial = reducer(undefined, { type: 'init' });
    const rated = reducer(initial, respond({ rating: 4 }));

    expect(rated.tokens).toEqual(['token']);
    expect(rated.kwyjibo.history).toHaveLength(1);
    expect(rated.pointBalance).toBe(TILES_PER_ACTION);
    expect(rated.streakStart).toBe(Date.now());
    expect(rated.streakEnd).toBe(Date.now());
    expect(reducer(rated, respond({ rating: 6 }))).toEqual(rated);
  });

  it('blocks mosaic updates without enough points', () => {
    const reducer = createRootReducer(
      createInitialState('/test'),
      mosaic,
      { pointBalance: 0, streakStart: 0, streakEnd: 0 },
      [],
      false,
    );
    const initial = reducer(undefined, { type: 'init' });
    const action = setMosaicTile({ tileKey: '0,0', colorOptions: ['#112233'] });

    expect(reducer(initial, action)).toBe(initial);
  });
});
