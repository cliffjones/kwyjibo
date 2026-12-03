import type { NavigateFunction } from 'react-router';
import { HELP_PATH } from '../../../constants';
import { getSectionPath } from '../../../helpers/get-section-path';

export const showHelp = (path: string, navigate: NavigateFunction) => {
  navigate({ pathname: getSectionPath(path, HELP_PATH) });
};
