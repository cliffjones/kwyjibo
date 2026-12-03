import { loadRootData } from './load-root-data';

export const loadLightMode = (): boolean | undefined => {
  const lightMode = loadRootData().lightMode;
  return typeof lightMode === 'boolean' ? lightMode : undefined;
};
