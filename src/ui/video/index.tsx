import './style.scss';
import { toEmbedUrl } from './helpers/to-embed-url';

export const Video = ({ src, alt }: { src: string; alt?: string }) => (
  <iframe
    className="video"
    width="560"
    height="315"
    src={toEmbedUrl(src)}
    title={alt || 'Video player'}
    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
    referrerPolicy="strict-origin-when-cross-origin"
    allowFullScreen
  />
);
