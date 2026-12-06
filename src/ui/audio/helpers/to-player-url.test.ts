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
  });

  it('leaves existing player URLs and unrelated URLs unchanged', () => {
    const player = 'https://w.soundcloud.com/player/?url=https%3A//api.soundcloud.com/tracks/example';
    expect(toPlayerUrl(player)).toBe(player);
    expect(toPlayerUrl('https://example.com/audio')).toBe('https://example.com/audio');
    expect(toPlayerUrl('https://on.soundcloud.com/example')).toBe('https://on.soundcloud.com/example');
  });
});
