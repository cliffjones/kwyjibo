import { validatePathSegment } from './validate-path-segment';

describe('validatePathSegment', () => {
  it('decodes valid path segments', () => {
    expect(validatePathSegment('hello%20world')).toBe('hello world');
  });

  it.each(['', '%', '..', '%2e%2e', '%2f', '%5c'])('rejects malformed or unsafe segments', (segment) => {
    expect(validatePathSegment(segment)).toBe('');
  });
});
