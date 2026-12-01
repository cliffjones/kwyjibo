import { SHOW_MESSAGE_EVENT } from '../constants';
import { showAlert } from './show-alert';

describe('showAlert', () => {
  it('dispatches its message as an alert', () => {
    const listener = vi.fn();
    window.addEventListener(SHOW_MESSAGE_EVENT, listener);
    try {
      showAlert('Warning');
      expect((listener.mock.calls[0][0] as CustomEvent).detail).toEqual({ text: 'Warning', alert: true });
    } finally {
      window.removeEventListener(SHOW_MESSAGE_EVENT, listener);
    }
  });
});
