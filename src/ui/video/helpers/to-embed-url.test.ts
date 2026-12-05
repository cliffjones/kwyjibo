import { toEmbedUrl } from './to-embed-url';

describe('toEmbedUrl', () => {
  it('converts YouTube watch URLs and preserves other parameters', () => {
    expect(toEmbedUrl('https://www.youtube.com/watch?v=0WsWJTnVg-M&t=10'))
      .toBe('https://www.youtube.com/embed/0WsWJTnVg-M?t=10');
  });

  it('leaves embed and non-YouTube URLs unchanged', () => {
    expect(toEmbedUrl('https://www.youtube.com/embed/example?si=token'))
      .toBe('https://www.youtube.com/embed/example?si=token');
    expect(toEmbedUrl('https://example.com/watch?v=example')).toBe('https://example.com/watch?v=example');
  });

  it('leaves watch URLs without a video id unchanged', () => {
    expect(toEmbedUrl('https://www.youtube.com/watch')).toBe('https://www.youtube.com/watch');
  });
});
