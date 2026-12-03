import { MOSAIC_PATH } from '../../../constants';
import { K_DELIMS } from '../../../helpers/constants';
import { getSectionPath } from '../../../helpers/get-section-path';
import { encodeMosaic } from './encode-mosaic';

export const createMosaicUrl = (tiles: Record<string, string>, href: string) => {
  const url = new URL(href);
  const code = encodeMosaic(tiles);
  url.pathname = getSectionPath(url.pathname, `${MOSAIC_PATH}${K_DELIMS.namespace}${code}`);
  return url.toString();
};
