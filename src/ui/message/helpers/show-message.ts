import { SHOW_MESSAGE_EVENT } from '../constants';
import type { ShowMessageDetail } from '../types';

export const showMessage = (text: string, alert = false) => {
  if (typeof window === 'undefined') {
    return;
  }

  window.dispatchEvent(new CustomEvent<ShowMessageDetail>(SHOW_MESSAGE_EVENT, { detail: { text, alert } }));
};
