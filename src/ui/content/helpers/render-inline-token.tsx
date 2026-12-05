import type { ReactNode } from 'react';
import { Image } from '../../image';
import { Link } from '../../link';
import { Video } from '../../video';
import { renderText } from './render-text';
import { tokenizeInline } from './tokenize-inline';
import type { InlineToken } from '../types';

const isYouTubeUrl = (url: string): boolean => {
  try {
    const parsedUrl = new URL(url, window.location.href);
    const isYouTubeHost = parsedUrl.hostname === 'youtube.com' || parsedUrl.hostname.endsWith('.youtube.com');
    return isYouTubeHost && (parsedUrl.pathname.startsWith('/embed/') || parsedUrl.pathname === '/watch');
  } catch {
    return false;
  }
};

// Renders one parsed inline token as its corresponding element.
export const renderInlineToken = (token: InlineToken, key: number): ReactNode => {
  if (token.type === 'image') {
    return isYouTubeUrl(token.url)
      ? <Video key={key} src={token.url} alt={token.text || undefined} />
      : <Image key={key} src={token.url} alt={token.text} />;
  }

  if (token.type === 'link') {
    const children = token.image
      ? isYouTubeUrl(token.image.url)
        ? <Video src={token.image.url} alt={token.image.text || undefined} />
        : <Image src={token.image.url} alt={token.image.text} />
      : renderText(token.text);
    return (
      <Link key={key} href={token.url} title={token.title} aria-label={token.image?.text || undefined}>
        {children}
      </Link>
    );
  }

  const children = token.type === 'em' || token.type === 'strong'
    ? tokenizeInline(token.text).map((child, index) => renderInlineToken(child, index))
    : renderText(token.text);
  return token.type === 'code' ? (
    <code key={key}>{children}</code>
  ) : token.type === 'em' ? (
    <em key={key}>{children}</em>
  ) : token.type === 'strong' ? (
    <strong key={key}>{children}</strong>
  ) : (
    children
  );
};
