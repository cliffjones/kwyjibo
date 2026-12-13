import { useSelector } from 'react-redux';
import { getField } from '../../helpers/get-field';
import type { RootState } from '../../store';
import { Button } from '../../ui/button';
import { ButtonSet } from '../../ui/button/button-set';
import { Card } from '../../ui/card';
import { Content } from '../../ui/content';
import { Icon } from '../../ui/icon';
import { getAccuracy } from './helpers/get-accuracy';
import { getResults } from './helpers/get-results';

export const Results = ({ endTime, handleReset }: { endTime: number; handleReset: () => void }) => {
  const deckConfig = useSelector((state: RootState) => state.kwyjibo.deckConfig);
  const itemCount = useSelector((state: RootState) => state.kwyjibo.items.length);
  const resultItems = useSelector((state: RootState) => state.kwyjibo.resultItems ?? []);
  const ratingTotal = useSelector((state: RootState) => state.kwyjibo.ratingTotal);
  const ratingCount = useSelector((state: RootState) => state.kwyjibo.ratingCount);
  const responseLinkCounts = useSelector((state: RootState) => state.kwyjibo.responseLinkCounts ?? {});
  const startTime = useSelector((state: RootState) => state.kwyjibo.startTime);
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
  const content = resultItem?.task ?? getResults(itemCount, ratingTotal, ratingCount, startTime, endTime, deckConfig);

  return (
    <Card>
      <Content text={content} variant="fill" />
      <ButtonSet>
        <Button onClick={handleReset}>
          <Icon name="reset" />
          {getField(deckConfig, 'resetButton')}
        </Button>
      </ButtonSet>
    </Card>
  );
};
