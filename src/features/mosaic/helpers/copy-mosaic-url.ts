import { showAlert } from '../../../ui/message/helpers/show-alert';
import { getField } from '../../../processing/get-field';
import type { ConfigData } from '../../../processing/types';
import { showMessage } from '../../../ui/message/helpers/show-message';
import { createMosaicUrl } from './create-mosaic-url';

export const copyMosaicUrl = async (
  tiles: Record<string, string>,
  href = window.location.href,
  configData: ConfigData = {},
) => {
  if (!navigator.clipboard?.writeText) {
    showAlert(getField(configData, 'clipboardUnavailableMessage'));
    return;
  }

  try {
    await navigator.clipboard.writeText(createMosaicUrl(tiles, href));
    showMessage(getField(configData, 'mosaicUrlCopiedMessage'));
  } catch {
    showAlert(getField(configData, 'clipboardUnavailableMessage'));
  }
};
