import { isPrivateFilesResponse } from './is-private-files-response';

describe('isPrivateFilesResponse', () => {
  it('accepts a response with string segments and valid files', () => {
    expect(
      isPrivateFilesResponse({
        segments: ['private'],
        files: [{ segment: 'private', name: 'private.k', content: 'data' }],
      }),
    ).toBe(true);
  });

  it('rejects malformed segments or files', () => {
    expect(isPrivateFilesResponse(null)).toBe(false);
    expect(isPrivateFilesResponse({ segments: [1], files: [] })).toBe(false);
    expect(isPrivateFilesResponse({ segments: [], files: [{ name: 'private.k' }] })).toBe(false);
  });
});
