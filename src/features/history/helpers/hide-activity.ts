import type { NavigateFunction } from 'react-router';
import { ACTIVITY_PATH } from '../../../constants';

export const hideActivity = (path: string, navigate: NavigateFunction) => {
  const segments = path.split('/').filter((segment) => segment && segment !== ACTIVITY_PATH);
  navigate({ pathname: `/${segments.join('/')}` });
};
