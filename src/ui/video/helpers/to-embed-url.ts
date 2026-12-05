export const toEmbedUrl = (src: string): string => {
  try {
    const url = new URL(src, window.location.href);
    const host = url.hostname.toLowerCase();
    if (host !== 'youtube.com' && !host.endsWith('.youtube.com')) {
      return src;
    }

    if (url.pathname === '/watch') {
      const videoId = url.searchParams.get('v');
      if (videoId) {
        url.pathname = `/embed/${videoId}`;
        url.searchParams.delete('v');
      }
    }
    return url.toString();
  } catch {
    return src;
  }
};
