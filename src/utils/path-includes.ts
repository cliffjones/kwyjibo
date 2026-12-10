import { K_DELIMS } from '../helpers/constants';
import { pathToSegments } from './path-to-segments';

export const pathIncludes = (haystack: string, needle: string) => {
  const segments = pathToSegments(haystack).filter(
    (segment) => segment === needle || segment.startsWith(`${needle}${K_DELIMS.namespace}`),
  );
  return segments.length > 0;
};
