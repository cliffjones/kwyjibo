import { isPrivateFile } from './is-private-file';

describe('isPrivateFile', () => {
  it('accepts files with string segment, name, and content', () => {
    expect(isPrivateFile({ segment: 'private', name: 'private.k', content: '' })).toBe(true);
  });

  it('rejects missing or incorrectly typed fields', () => {
    expect(isPrivateFile(null)).toBe(false);
    expect(isPrivateFile({ segment: 'private', name: 'private.k' })).toBe(false);
    expect(isPrivateFile({ segment: 'private', name: 7, content: 'data' })).toBe(false);
  });
});
