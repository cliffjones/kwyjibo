import { BASE_URL, K_DELIMS } from './constants';
import { getSectionType } from './get-section-path';

export const normalizeDeckPath = (value: string) => {
  let path = value.trim();
  if (/^https?:\/\//i.test(path)) {
    try {
      path = new URL(path).pathname;
    } catch {
      return '';
    }
  }

  path = path.split('?')[0].split('#')[0];
  const basePath = BASE_URL.replace(/\/+$/, '');
  if (basePath && (path.toLowerCase() === basePath.toLowerCase() || path.toLowerCase().startsWith(`${basePath.toLowerCase()}/`))) {
    path = path.slice(basePath.length);
  }
  path = path.replace(/\.k$/i, '');

  const segments = path
    .split('/')
    .filter(Boolean)
    .map((segment) => (segment.startsWith(K_DELIMS.namespace) || getSectionType(segment) ? segment : segment.toLowerCase()));

  return `/${segments.join('/')}`;
};
