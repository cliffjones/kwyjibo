const PLAYER_URL = 'https://w.soundcloud.com/player/';

const normalizeSoundCloudUrl = (url: URL): string => {
  url.protocol = 'https:';
  url.hostname = url.hostname.toLowerCase().replace(/^www\./, '');
  url.search = '';
  url.hash = '';
  return url.toString();
};

export const toPlayerUrl = (src: string, lightMode = false): string => {
  try {
    const url = new URL(src, window.location.href);
    const host = url.hostname.toLowerCase();
    const isPlayer = host === 'w.soundcloud.com' && url.pathname.replace(/\/+$/, '') === '/player';
    if (!isPlayer && host !== 'soundcloud.com' && host !== 'www.soundcloud.com') {
      return src;
    }

    const player = isPlayer ? url : new URL(PLAYER_URL);
    const trackUrl = player.searchParams.get('url');
    if (isPlayer && trackUrl) {
      const normalizedTrack = new URL(trackUrl, player);
      if (normalizedTrack.hostname === 'soundcloud.com' || normalizedTrack.hostname === 'www.soundcloud.com') {
        player.searchParams.set('url', normalizeSoundCloudUrl(normalizedTrack));
      }
    } else if (!isPlayer) {
      player.searchParams.set('url', normalizeSoundCloudUrl(url));
    }

    player.protocol = 'https:';
    player.hostname = 'w.soundcloud.com';
    player.searchParams.set('color', '#081020');
    player.searchParams.set('inverse', String(!lightMode));
    player.searchParams.set('auto_play', 'true');
    player.searchParams.set('hide_related', 'true');
    player.searchParams.set('show_comments', 'false');
    player.searchParams.set('show_user', 'false');
    player.searchParams.set('show_reposts', 'false');
    player.searchParams.set('show_teaser', 'false');
    player.searchParams.set('show_artwork', 'false');
    player.searchParams.set('show_playcount', 'false');
    player.searchParams.set('buying', 'false');
    player.searchParams.set('sharing', 'false');
    player.searchParams.set('download', 'false');
    player.searchParams.set('visual', 'false');
    return player.toString();
  } catch {
    return src;
  }
};
