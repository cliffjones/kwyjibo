import type { NavigateFunction } from 'react-router';
import { ACTIVITY_PATH } from '../../../constants';
import { getSectionPath } from '../../../helpers/get-section-path';

export const showActivity = (path: string, navigate: NavigateFunction) => {
  navigate({ pathname: getSectionPath(path, ACTIVITY_PATH) });
};
