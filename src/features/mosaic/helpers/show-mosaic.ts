import { NavigateFunction } from 'react-router';
import { MOSAIC_PATH } from '../../../constants';
import { getSectionPath } from '../../../helpers/get-section-path';

export const showMosaic = (path: string, navigate: NavigateFunction) => {
  navigate({ pathname: getSectionPath(path, MOSAIC_PATH) });
};
