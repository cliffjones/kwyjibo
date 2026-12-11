import { getSectionType } from './get-section-path';

export const canPersistPathState = (path: string) =>
  !path.split('/').some((segment) => getSectionType(segment));
