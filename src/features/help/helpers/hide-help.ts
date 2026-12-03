import type { NavigateFunction } from 'react-router';
import { HELP_PATH } from '../../../constants';

export const hideHelp = (path: string, navigate: NavigateFunction) => {
  const segments = path.split('/').filter((segment) => segment && segment !== HELP_PATH);
  navigate({ pathname: `/${segments.join('/')}` });
};
