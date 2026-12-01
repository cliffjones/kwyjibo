import { parsePathSegment } from './parse-path-segment';

describe('parsePathSegment', () => {
  it('expands namespaced segments into base and topic files', () => {
    expect(parsePathSegment('science:space')).toEqual(['science/index.k', 'science/space.k']);
    expect(parsePathSegment('hello%20world')).toEqual(['hello world.k']);
  });

  it('rejects invalid stems and ignores invalid namespaces', () => {
    expect(parsePathSegment('science:%2f')).toEqual([]);
    expect(parsePathSegment('%2e:space')).toEqual(['space.k']);
  });
});
