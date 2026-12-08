import { getField } from '../../helpers/get-field';
import type { DeckConfig } from '../../types';
import { showAlert } from '../../ui/message/helpers/show-alert';
import { STORAGE_KEY } from '../constants';
import type { MosaicState } from '../types';
import { loadRootData } from './load-root-data';

export const saveMosaic = (mosaic: MosaicState, deckConfig: DeckConfig = {}) => {
  if (typeof window === 'undefined') {
    return;
  }

  const rootData = loadRootData();
  rootData.mosaic = mosaic;

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(rootData));
  } catch (error) {
    showAlert(`${getField(deckConfig, 'unableToSaveAppStateMessage')}   ${error}`);
  }
};
