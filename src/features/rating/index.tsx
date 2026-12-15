import { useSelector } from 'react-redux';
import { DECK_MODES } from '../../helpers/constants';
import { getField } from '../../helpers/get-field';
import type { RootState } from '../../store';
import { Button } from '../../ui/button';
import { ButtonSet } from '../../ui/button/button-set';
import { Icon } from '../../ui/icon';
import { RATING_ICONS } from './constants';
import './style.scss';

export const Rating = ({
  handleRating,
  binary = false,
}: {
  handleRating: (rating: number) => void;
  binary?: boolean;
}) => {
  const deckConfig = useSelector((state: RootState) => state.kwyjibo.deckConfig);

  if (binary) {
    return (
      <div className="rating">
        <Button onClick={() => handleRating(5)}>
          <Icon name="check" />
          {getField(deckConfig, 'binaryRatingLabel')}
        </Button>
      </div>
    );
  }

  return (
    <div className="rating">
      <span>{getField(deckConfig, deckConfig.mode === DECK_MODES.hunt ? 'huntRatingPrompt' : 'ratingPrompt')}</span>
      <ButtonSet>
        <Button variant="rating no" onClick={() => handleRating(1)} title={getField(deckConfig, 'ratingLabel1')}>
          <Icon name={RATING_ICONS[0]} />
        </Button>
        <Button variant="rating negative" onClick={() => handleRating(2)} title={getField(deckConfig, 'ratingLabel2')}>
          <Icon name={RATING_ICONS[1]} />
        </Button>
        <Button variant="rating neutral" onClick={() => handleRating(3)} title={getField(deckConfig, 'ratingLabel3')}>
          <Icon name={RATING_ICONS[2]} />
        </Button>
        <Button variant="rating positive" onClick={() => handleRating(4)} title={getField(deckConfig, 'ratingLabel4')}>
          <Icon name={RATING_ICONS[3]} />
        </Button>
        <Button variant="rating yes" onClick={() => handleRating(5)} title={getField(deckConfig, 'ratingLabel5')}>
          <Icon name={RATING_ICONS[4]} />
        </Button>
      </ButtonSet>
    </div>
  );
};
