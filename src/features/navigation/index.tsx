import { useNavigate } from 'react-router';
import { normalizeDeckPath } from '../../helpers/normalize-deck-path';
import { SelectorInput } from '../../ui/selector/selector-input';
import { getCachedDeckOptions } from './helpers/get-cached-deck-options';

export const Navigation = () => {
  const navigate = useNavigate();

  return (
    <SelectorInput
      icon="deck"
      title="Choose a deck to load"
      options={getCachedDeckOptions()}
      onSelect={(value) => navigate(normalizeDeckPath(value))}
    />
  );
};
