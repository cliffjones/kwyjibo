import { countTextCharacters } from './count-text-characters';

describe('countTextCharacters', () => {
  it('excludes whitespace and punctuation while keeping Unicode letters and numbers', () => {
    expect(countTextCharacters('Hello,  世界! 123…')).toBe(10);
  });
});
