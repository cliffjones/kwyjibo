import { getSectionPath, getSectionType } from './get-section-path';

export const normalizeSectionPath = (path: string) => {
  const sections = path.split('/').filter((segment) => getSectionType(segment));
  if (new Set(sections.map(getSectionType)).size < 2) {
    return path;
  }
  return getSectionPath(path, sections[sections.length - 1]);
};
