import { showAlert } from '../../ui/message/helpers/show-alert';
import { saveLightMode } from './save-light-mode';

vi.mock('../../ui/message/helpers/show-alert', () => ({
  showAlert: vi.fn(),
}));

describe('saveLightMode', () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.mocked(showAlert).mockClear();
  });

  it('preserves other global data when updating the preference', () => {
    window.localStorage.setItem('kwyjibo', JSON.stringify({ tokens: ['abc'], pointBalance: 2 }));
    expect(saveLightMode(true)).toBe(true);
    expect(JSON.parse(window.localStorage.getItem('kwyjibo') ?? '{}')).toEqual({
      tokens: ['abc'], pointBalance: 2, lightMode: true,
    });
  });

  it('reports storage errors using the configured message', () => {
    const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('disk full');
    });
    expect(saveLightMode(true, { unableToSaveAppStateMessage: 'State save failed.' })).toBe(false);
    expect(showAlert).toHaveBeenCalledWith('State save failed.   Error: disk full');
    setItem.mockRestore();
  });
});
