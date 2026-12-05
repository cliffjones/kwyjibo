import type { ConfigData } from '../types';
import { DECK_MODES, DEFAULT_DECK_MODE } from './constants';

export const normalizeConfigData = (configData: ConfigData): ConfigData => {
  const mode = Object.values(DECK_MODES).includes(configData.mode ?? '') ? configData.mode : DEFAULT_DECK_MODE;

  return {
    ...configData,
    mode,
    ...(configData.binary || mode === DECK_MODES.book || mode === DECK_MODES.game ? { binary: true } : {}),
  };
};
