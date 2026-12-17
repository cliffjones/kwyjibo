import { MOSAIC_PATH } from '../../../constants';
import { K_DELIMS } from '../../../helpers/constants';
import { encodeMosaic } from './encode-mosaic';

export const createMosaicUrl = (tiles: Record<string, string>) => {
  const code = encodeMosaic(tiles);
  return `https://kwyj.app/${MOSAIC_PATH}${K_DELIMS.namespace}${code}`;
};
