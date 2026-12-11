import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router';
import { getField } from '../../helpers/get-field';
import { normalizeDeckPath } from '../../helpers/normalize-deck-path';
import { RootState } from '../../store';
import { SelectorInput } from '../../ui/selector/selector-input';
import { getCachedDeckOptions } from './helpers/get-cached-deck-options';

export const Navigation = () => {
  const navigate = useNavigate();
  const deckConfig = useSelector((state: RootState) => state.kwyjibo.deckConfig);

  return (
    <SelectorInput
      icon="deck"
      title={getField(deckConfig, 'navigationMessage')}
      options={getCachedDeckOptions()}
      onSelect={(value) => navigate(normalizeDeckPath(value))}
    />
  );
};
