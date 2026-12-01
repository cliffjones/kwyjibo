import { getField } from '../../helpers/get-field';
import type { ConfigData } from '../../helpers/types';
import { showAlert } from '../../ui/message/helpers/show-alert';
import { STORAGE_KEY } from '../constants';
import { loadRootData } from './load-root-data';
import type { MosaicState } from '../types';

export const saveMosaic = (mosaic: MosaicState, configData: ConfigData = {}) => {
  if (typeof window === 'undefined') {
    return;
  }

  const rootData = loadRootData();
  rootData.mosaic = mosaic;

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(rootData));
  } catch (error) {
    showAlert(`${getField(configData, 'unableToSaveAppStateMessage')}   ${error}`);
  }
};
