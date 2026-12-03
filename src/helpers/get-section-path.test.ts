import { getSectionPath } from './get-section-path';

describe('getSectionPath', () => {
  it('replaces all section segments while preserving deck and namespace segments', () => {
    expect(getSectionPath('/es/h/m:abc/es:help/m/help/h', 'h')).toBe('/es/es:help/help/h');
    expect(getSectionPath('/es/h/m:abc/es:help/m/help/h', 'm')).toBe('/es/es:help/help/m');
  });

  it('adds a section to the root', () => {
    expect(getSectionPath('/', 'h')).toBe('/h');
  });
});
