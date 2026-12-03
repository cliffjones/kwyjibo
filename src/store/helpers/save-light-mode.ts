import { getField } from '../../helpers/get-field';
import type { ConfigData } from '../../types';
import { showAlert } from '../../ui/message/helpers/show-alert';
import { STORAGE_KEY } from '../constants';
import { loadRootData } from './load-root-data';

export const saveLightMode = (lightMode: boolean, configData: ConfigData = {}) => {
  if (typeof window === 'undefined') {
    return false;
  }

  const rootData = loadRootData();
  rootData.lightMode = lightMode;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(rootData));
    return true;
  } catch (error) {
    showAlert(`${getField(configData, 'unableToSaveAppStateMessage')}   ${error}`);
    return false;
  }
};
