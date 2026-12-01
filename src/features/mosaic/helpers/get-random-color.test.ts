import { getRandomColor } from './get-random-color';

describe('getRandomColor', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('pads generated colors to six hexadecimal digits', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    expect(getRandomColor()).toBe('#000000');
    vi.mocked(Math.random).mockReturnValue(0.5);
    expect(getRandomColor()).toBe('#800000');
  });
});
