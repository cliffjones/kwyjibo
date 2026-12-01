import * as alerts from '../../ui/message/helpers/show-alert';
import { saveProgress } from './save-progress';

describe('saveProgress', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('preserves unrelated root data when saving progress', () => {
    window.localStorage.setItem('kwyjibo', JSON.stringify({ tokens: ['alpha'] }));
    saveProgress({ pointBalance: 1.5, streakStart: 10, streakEnd: 20 });

    expect(JSON.parse(window.localStorage.getItem('kwyjibo') ?? 'null')).toEqual({
      tokens: ['alpha'],
      pointBalance: 1.5,
      streakStart: 10,
      streakEnd: 20,
    });
  });

  it('reports storage errors using the configured message', () => {
    const alert = vi.spyOn(alerts, 'showAlert').mockImplementation(() => {});
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('storage failed');
    });
    saveProgress({ pointBalance: 0, streakStart: 0, streakEnd: 0 }, {
      unableToSaveAppStateMessage: 'Cannot save',
    });

    expect(alert).toHaveBeenCalledWith('Cannot save   Error: storage failed');
  });
});
