import { toPlayerUrl } from './to-player-url';

describe('toPlayerUrl', () => {
  it('converts SoundCloud share URLs to player URLs', () => {
    const result = new URL(
      toPlayerUrl('https://soundcloud.com/adventuretimeofficial/dreams-and-smells?si=tracking'),
    );

    expect(result.origin + result.pathname).toBe('https://w.soundcloud.com/player/');
    expect(result.searchParams.get('url')).toBe(
      'https://soundcloud.com/adventuretimeofficial/dreams-and-smells',
    );
    expect(result.searchParams.get('auto_play')).toBe('true');
    expect(result.searchParams.get('color')).toBe('#081020');
    expect(result.searchParams.get('inverse')).toBe('true');
    expect(result.searchParams.get('visual')).toBe('false');
    expect(result.searchParams.get('show_artwork')).toBe('false');
    expect(result.searchParams.get('show_comments')).toBe('false');
    expect(result.searchParams.get('hide_related')).toBe('true');
  });

  it('normalizes existing player URLs and enforces minimal autoplay settings', () => {
    const player =
      'http://w.soundcloud.com/player/?url=https%3A//www.soundcloud.com/artist/track%3Fsi%3Dtracking';
    const result = new URL(toPlayerUrl(player));

    expect(result.protocol).toBe('https:');
    expect(result.searchParams.get('url')).toBe('https://soundcloud.com/artist/track');
    expect(result.searchParams.get('auto_play')).toBe('true');
    expect(result.searchParams.get('inverse')).toBe('true');
    expect(result.searchParams.get('visual')).toBe('false');
  });

  it('leaves unrelated URLs unchanged', () => {
    expect(toPlayerUrl('https://example.com/audio')).toBe('https://example.com/audio');
    expect(toPlayerUrl('https://on.soundcloud.com/example')).toBe('https://on.soundcloud.com/example');
  });

  it('normalizes the www SoundCloud host', () => {
    const result = new URL(toPlayerUrl('http://www.soundcloud.com/artist/track?si=tracking'));

    expect(result.searchParams.get('url')).toBe('https://soundcloud.com/artist/track');
  });

  it('uses the light player scheme in light mode', () => {
    const result = new URL(toPlayerUrl('https://soundcloud.com/artist/track', true));

    expect(result.searchParams.get('inverse')).toBe('false');
  });
});
