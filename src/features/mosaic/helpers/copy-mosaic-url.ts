import { getField } from '../../../helpers/get-field';
import type { DeckConfig } from '../../../types';
import { showAlert } from '../../../ui/message/helpers/show-alert';
import { showMessage } from '../../../ui/message/helpers/show-message';
import { createMosaicUrl } from './create-mosaic-url';

export const copyMosaicUrl = async (
  tiles: Record<string, string>,
  href = window.location.href,
  deckConfig: DeckConfig = {},
) => {
  if (!navigator.clipboard?.writeText) {
    showAlert(getField(deckConfig, 'clipboardUnavailableMessage'));
    return;
  }

  try {
    await navigator.clipboard.writeText(createMosaicUrl(tiles, href));
    showMessage(getField(deckConfig, 'mosaicUrlCopiedMessage'));
  } catch {
    showAlert(getField(deckConfig, 'clipboardUnavailableMessage'));
  }
};
