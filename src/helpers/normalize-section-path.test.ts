import { normalizeSectionPath } from './normalize-section-path';

describe('normalizeSectionPath', () => {
  it('keeps the last section when help and mosaic both appear', () => {
    expect(normalizeSectionPath('/es/m:code/h')).toBe('/es/h');
    expect(normalizeSectionPath('/es/h/m:code')).toBe('/es/m:code');
  });

  it('leaves routes with one section or namespaced decks unchanged', () => {
    expect(normalizeSectionPath('/es/h/h')).toBe('/es/h/h');
    expect(normalizeSectionPath('/es/h:deck')).toBe('/es/h:deck');
    expect(normalizeSectionPath('/es')).toBe('/es');
  });
});
