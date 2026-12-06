const PLAYER_URL = 'https://w.soundcloud.com/player/';

export const toPlayerUrl = (src: string): string => {
  try {
    const url = new URL(src, window.location.href);
    const host = url.hostname.toLowerCase();
    if (host === 'w.soundcloud.com' && url.pathname === '/player/') {
      return url.toString();
    }
    if (host !== 'soundcloud.com') {
      return src;
    }

    url.search = '';
    url.hash = '';
    const player = new URL(PLAYER_URL);
    player.searchParams.set('url', url.toString());
    player.searchParams.set('color', '#000000');
    player.searchParams.set('auto_play', 'true');
    player.searchParams.set('hide_related', 'false');
    player.searchParams.set('show_comments', 'true');
    player.searchParams.set('show_user', 'true');
    player.searchParams.set('show_reposts', 'false');
    player.searchParams.set('show_teaser', 'true');
    return player.toString();
  } catch {
    return src;
  }
};
