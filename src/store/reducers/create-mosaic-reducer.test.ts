import { setMosaicColor, setMosaicTile } from '../actions';
import { createMosaicReducer } from './create-mosaic-reducer';

describe('createMosaicReducer', () => {
  const initial = { tiles: { '0,0': '#112233' }, currentColor: '#112233', colorOptions: ['#112233', '#445566'] };
  const reducer = createMosaicReducer(initial);

  it('only selects available colors or the eraser', () => {
    expect(reducer(initial, setMosaicColor('#abcdef'))).toEqual(initial);
    expect(reducer(initial, setMosaicColor('#445566')).currentColor).toBe('#445566');
    expect(reducer(initial, setMosaicColor('transparent')).currentColor).toBe('transparent');
  });

  it('updates and erases tiles while respecting palette constraints', () => {
    expect(reducer(initial, setMosaicTile({ tileKey: '1,0', colorOptions: [] }))).toEqual(initial);
    const updated = reducer(initial, setMosaicTile({ tileKey: '1,0', colorOptions: ['#445566'] }));
    expect(updated.tiles['1,0']).toBe('#112233');
    expect(updated.currentColor).toBe('#445566');
    const eraser = reducer(updated, setMosaicColor('transparent'));
    expect(reducer(eraser, setMosaicTile({ tileKey: '0,0', colorOptions: ['#445566'] })).tiles).toEqual({
      '1,0': '#112233',
    });
    expect(initial.tiles).toEqual({ '0,0': '#112233' });
  });
});
