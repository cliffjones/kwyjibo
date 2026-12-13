import { ACTIVITY_PATH, HELP_PATH, MOSAIC_PATH } from '../constants';
import { K_DELIMS } from './constants';

const sectionPaths = [
  { path: HELP_PATH, namespaced: false },
  { path: ACTIVITY_PATH, namespaced: false },
  { path: MOSAIC_PATH, namespaced: true },
] as const;

export const getSectionType = (segment: string) =>
  sectionPaths.find(
    ({ path, namespaced }) => segment === path || (namespaced && segment.startsWith(`${path}${K_DELIMS.namespace}`)),
  )?.path;

export const getSectionPath = (path: string, section: string) => {
  const segments = path.split('/').filter(
    (segment) => segment && !getSectionType(segment),
  );
  return `/${[...segments, section].join('/')}`;
};
