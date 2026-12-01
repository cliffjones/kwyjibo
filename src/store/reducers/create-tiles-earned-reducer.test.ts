import { respond, setMosaicTile } from '../actions';
import { createTilesEarnedReducer } from './create-tiles-earned-reducer';

describe('createTilesEarnedReducer', () => {
  const reducer = createTilesEarnedReducer(0);

  it('awards points for valid ratings and ignores invalid ratings', () => {
    expect(reducer(0, respond({ rating: 5 }))).toBe(0.5);
    expect(reducer(0.5, respond({ rating: 0 }))).toBe(0.5);
  });

  it('spends a point for mosaic tiles only when one is available', () => {
    const action = setMosaicTile({ tileKey: '0,0', colorOptions: ['#112233'] });
    expect(reducer(1.5, action)).toBe(0.5);
    expect(reducer(0.5, action)).toBe(0.5);
  });
});
