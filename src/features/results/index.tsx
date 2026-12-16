import { useSelector } from 'react-redux';
import { DECK_MODES } from '../../helpers/constants';
import { getField } from '../../helpers/get-field';
import type { RootState } from '../../store';
import { Button } from '../../ui/button';
import { ButtonSet } from '../../ui/button/button-set';
import { Card } from '../../ui/card';
import { Content } from '../../ui/content';
import { Icon } from '../../ui/icon';
import { getAccuracy } from './helpers/get-accuracy';
import { getResults } from './helpers/get-results';
import './style.scss';

export const Results = ({ endTime, handleReset }: { endTime: number; handleReset: () => void }) => {
  const deckConfig = useSelector((state: RootState) => state.kwyjibo.deckConfig);
  const itemCount = useSelector((state: RootState) => state.kwyjibo.items.length);
  const items = useSelector((state: RootState) => state.kwyjibo.items);
  const resultItems = useSelector((state: RootState) => state.kwyjibo.resultItems ?? []);
  const ratingTotal = useSelector((state: RootState) => state.kwyjibo.ratingTotal);
  const ratingCount = useSelector((state: RootState) => state.kwyjibo.ratingCount);
  const responseLinkCounts = useSelector((state: RootState) => state.kwyjibo.responseLinkCounts ?? {});
  const startTime = useSelector((state: RootState) => state.kwyjibo.startTime);
  const completedCharCount = useSelector((state: RootState) => state.kwyjibo.completedCharCount ?? 0);
  const accuracy = getAccuracy(ratingTotal, ratingCount);
  const highestLinkCount = Math.max(0, ...Object.values(responseLinkCounts));
  const mostUsedLinks = Object.entries(responseLinkCounts)
    .filter(([, count]) => count === highestLinkCount)
    .map(([link]) => link);
  const mostUsedLink = mostUsedLinks.length === 1 ? mostUsedLinks[0] : undefined;
  const fallbackResults = resultItems.filter(({ key }) => key == null);
  const resultItem =
    (mostUsedLink == null ? undefined : resultItems.find(({ key }) => key === mostUsedLink)) ??
    fallbackResults.find(({ score }) => (score ?? 0) <= accuracy);
  const huntResults = items.filter(({ rating }) => rating === 5);
  const content = resultItem?.task ??
    getResults(itemCount, ratingTotal, ratingCount, startTime, endTime, deckConfig, completedCharCount);
  const reset = (
    <Card>
      <ButtonSet>
        <Button onClick={handleReset}>
          <Icon name="reset" />
          {getField(deckConfig, 'resetButton')}
        </Button>
      </ButtonSet>
    </Card>
  );

  if (deckConfig.mode === DECK_MODES.hunt && huntResults.length) {
    return (
      <div className="results">
        <Card>
          <Content text={getField(deckConfig, 'huntResultsMessage')} variant="fill" />
        </Card>
        {huntResults.map(({ id, task }) => (
          <Card key={id}>
            <Content text={task} variant="fill" />
          </Card>
        ))}
        {reset}
      </div>
    );
  }

  return (
    <Card>
      <Content
        text={deckConfig.mode === DECK_MODES.hunt ? getField(deckConfig, 'huntNoResultsMessage') : content}
        variant="fill"
      />
      <ButtonSet>
        <Button onClick={handleReset}>
          <Icon name="reset" />
          {getField(deckConfig, 'resetButton')}
        </Button>
      </ButtonSet>
    </Card>
  );
};
