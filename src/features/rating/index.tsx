import { getField } from '../../processing/get-field';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import { Button } from '../../ui/button';
import { ButtonSet } from '../../ui/button/button-set';
import { Icon } from '../../ui/icon';
import { RATING_ICONS } from './constants';

export const Rating = ({ handleRating }: { handleRating: (rating: number) => void }) => {
  const configData = useSelector((state: RootState) => state.kwyjibo.configData);
  return (
    <ButtonSet>
      {getField(configData, 'ratingPrompt')}
      <Button variant="rating no" onClick={() => handleRating(1)} title={getField(configData, 'ratingLabel1')}>
        <Icon name={RATING_ICONS[0]} />
      </Button>
      <Button
        variant="rating negative"
        onClick={() => handleRating(2)}
        title={getField(configData, 'ratingLabel2')}
      >
        <Icon name={RATING_ICONS[1]} />
      </Button>
      <Button
        variant="rating neutral"
        onClick={() => handleRating(3)}
        title={getField(configData, 'ratingLabel3')}
      >
        <Icon name={RATING_ICONS[2]} />
      </Button>
      <Button
        variant="rating positive"
        onClick={() => handleRating(4)}
        title={getField(configData, 'ratingLabel4')}
      >
        <Icon name={RATING_ICONS[3]} />
      </Button>
      <Button
        variant="rating yes"
        onClick={() => handleRating(5)}
        title={getField(configData, 'ratingLabel5')}
      >
        <Icon name={RATING_ICONS[4]} />
      </Button>
    </ButtonSet>
  );
};
