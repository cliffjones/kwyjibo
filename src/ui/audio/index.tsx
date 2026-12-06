import './style.scss';
import { toPlayerUrl } from './helpers/to-player-url';

export const Audio = ({ src, alt }: { src: string; alt?: string }) => (
  <iframe
    className="audio"
    width="100%"
    height="166"
    scrolling="no"
    src={toPlayerUrl(src)}
    title={alt || 'Audio player'}
    allow="autoplay; encrypted-media"
  />
);
