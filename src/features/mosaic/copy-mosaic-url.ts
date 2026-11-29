import { showAlert } from '../../ui/message/show-alert';
import { showMessage } from '../../ui/message/show-message';
import { createMosaicUrl } from './create-mosaic-url';

export const copyMosaicUrl = async (tiles: Record<string, string>, href = window.location.href) => {
  if (!navigator.clipboard?.writeText) {
    showAlert('The clipboard is not available.');
    return;
  }

  try {
    await navigator.clipboard.writeText(createMosaicUrl(tiles, href));
    showMessage('Your mosaic URL has been copied to the clipboard.');
  } catch {
    showAlert('The clipboard is not available.');
  }
};
