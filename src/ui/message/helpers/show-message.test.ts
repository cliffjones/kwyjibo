import { SHOW_MESSAGE_EVENT } from '../constants';
import { showMessage } from './show-message';

describe('showMessage', () => {
  it('dispatches the message text and alert flag', () => {
    const listener = vi.fn();
    window.addEventListener(SHOW_MESSAGE_EVENT, listener);
    try {
      showMessage('Hello');
      showMessage('Warning', true);
      expect(listener).toHaveBeenCalledTimes(2);
      expect((listener.mock.calls[0][0] as CustomEvent).detail).toEqual({ text: 'Hello', alert: false });
      expect((listener.mock.calls[1][0] as CustomEvent).detail).toEqual({ text: 'Warning', alert: true });
    } finally {
      window.removeEventListener(SHOW_MESSAGE_EVENT, listener);
    }
  });
});
