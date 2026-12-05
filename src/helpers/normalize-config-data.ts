import type { ConfigData } from '../types';
import { DECK_MODES, DEFAULT_DECK_MODE } from './constants';

export const normalizeConfigData = (configData: ConfigData): ConfigData => ({
  ...configData,
  mode: Object.values(DECK_MODES).includes(configData.mode ?? '')
    ? configData.mode
    : DEFAULT_DECK_MODE,
});
