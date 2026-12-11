import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import { toPlayerUrl } from './helpers/to-player-url';
import './style.scss';

export const Audio = ({ src, alt }: { src: string; alt?: string }) => {
  const lightMode = useSelector((state: RootState) => state.lightMode);

  return (
    <iframe
      className="audio"
      width="100%"
      height="20"
      src={toPlayerUrl(src, lightMode)}
      title={alt || 'Audio player'}
      allow="autoplay; encrypted-media"
    />
  );
};
