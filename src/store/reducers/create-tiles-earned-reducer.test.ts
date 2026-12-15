import { respond, setMosaicTile } from '../actions';
import { TILES_PER_ACTION } from '../constants';
import { createTilesEarnedReducer } from './create-tiles-earned-reducer';

describe('createTilesEarnedReducer', () => {
  const reducer = createTilesEarnedReducer(0);

  it('awards the same number of tiles for every response', () => {
    expect(reducer(0, respond({ rating: 5 }))).toBe(TILES_PER_ACTION);
    expect(reducer(TILES_PER_ACTION, respond({ rating: 1 }))).toBe(TILES_PER_ACTION * 2);
  });

  it('spends a point for mosaic tiles only when one is available', () => {
    const action = setMosaicTile({ tileKey: '0,0', colorOptions: ['#112233'] });
    expect(reducer(1.5, action)).toBe(0.5);
    expect(reducer(0.5, action)).toBe(0.5);
  });
});
