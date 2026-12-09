import { useSelector } from 'react-redux';
import { getField } from '../../helpers/get-field';
import type { RootState } from '../../store';
import { Button } from '../../ui/button';
import { ButtonSet } from '../../ui/button/button-set';
import { Card } from '../../ui/card';
import { Content } from '../../ui/content';
import { Icon } from '../../ui/icon';
import { getResults } from './helpers/get-results';

export const Results = ({ endTime, handleReset }: { endTime: number; handleReset: () => void }) => {
  const deckConfig = useSelector((state: RootState) => state.kwyjibo.deckConfig);
  const itemCount = useSelector((state: RootState) => state.kwyjibo.items.length);
  const ratingTotal = useSelector((state: RootState) => state.kwyjibo.ratingTotal);
  const ratingCount = useSelector((state: RootState) => state.kwyjibo.ratingCount);
  const startTime = useSelector((state: RootState) => state.kwyjibo.startTime);

  return (
    <Card>
      <Content text={getResults(itemCount, ratingTotal, ratingCount, startTime, endTime, deckConfig)} variant="fill" />
      <ButtonSet>
        <Button onClick={handleReset}>
          <Icon name="reset" />
          {getField(deckConfig, 'resetButton')}
        </Button>
      </ButtonSet>
    </Card>
  );
};
