import { useId, useState, type ChangeEvent } from 'react';
import { useSelector } from 'react-redux';
import { DECK_MODES, ITEM_TYPES } from '../../helpers/constants';
import { getField } from '../../helpers/get-field';
import { sortResponses } from '../../helpers/sort-responses';
import type { RootState } from '../../store';
import type { ResponseData, TaskItem } from '../../types';
import { Box } from '../../ui/box';
import { Button } from '../../ui/button';
import { ButtonSet } from '../../ui/button/button-set';
import { Card } from '../../ui/card';
import { Content } from '../../ui/content';
import { Icon } from '../../ui/icon';
import { faceNumberToName } from '../../ui/icon/helpers/face-number-to-name';
import { Input } from '../../ui/input';
import { Rating } from '../rating';
import { RATING_ICONS } from '../rating/constants';
import { ratingToPercent } from '../rating/helpers/rating-to-percent';
import './style.scss';

const getEventTime = () => Date.now();

export const Task = ({
  item,
  handleRating,
  hidden = false,
}: {
  item: TaskItem;
  handleRating: (rating: number, time: number, response?: string, link?: string) => void;
  hidden?: boolean;
}) => {
  const deckConfig = useSelector((state: RootState) => state.kwyjibo.deckConfig);
  const [revealed, setRevealed] = useState(false);
  const [choiceReview, setChoiceReview] = useState<{ response: ResponseData; solution: string } | null>(null);
  const [inputValue, setInputValue] = useState(item.default ?? '');
  const taskLabelId = useId();
  const validRating = item.rating >= 1 && item.rating < 5 ? item.rating : 0;
  const sortedResponses = sortResponses(item.responses);
  const choiceSolution = item.responses.find(({ value }) => value === 5)?.text;
  const deferredChoiceModes = [DECK_MODES.shuffle, DECK_MODES.list, DECK_MODES.book, DECK_MODES.game];

  const rate = (rating: number, response?: string, link?: string) => {
    setRevealed(false);
    setChoiceReview(null);
    setInputValue(item.default ?? '');
    if (link === undefined) {
      handleRating(rating, getEventTime(), response);
    } else {
      handleRating(rating, getEventTime(), response, link);
    }
  };

  const chooseResponse = (response: ResponseData) => {
    if (response.value < 5 && choiceSolution && deferredChoiceModes.includes(deckConfig.mode ?? '')) {
      setChoiceReview({ response, solution: choiceSolution });
      return;
    }

    rate(response.value, response.text, response.link);
  };

  return (
    <div className="task" hidden={hidden}>
      <Card
        leftToolbar={
          item.topic || validRating ? (
            <>
              {item.topic ? (
                <div className="task-topic" dir="auto">
                  {item.topic}
                </div>
              ) : null}
            </>
          ) : undefined
        }
        rightToolbar={
          item.topic || validRating ? (
            <>
              {validRating ? (
                <Box
                  variant={`icon ${faceNumberToName(validRating)}-face`}
                  role="img"
                  title={`${getField(deckConfig, 'lastRatingMessage')} ${ratingToPercent(validRating)}%`}
                >
                  <Icon name={RATING_ICONS[Math.floor(validRating) - 1]} />
                </Box>
              ) : null}
            </>
          ) : undefined
        }
      >
        {item.task ? <Content text={item.task} variant="fill" id={taskLabelId} /> : null}
        {item.type === ITEM_TYPES.choice && sortedResponses.length ? (
          choiceReview ? null : (
            <ButtonSet variant="responses">
              {sortedResponses.map((response, index) => (
                <Button key={`${index}: ${response.text}`} onClick={() => chooseResponse(response)}>
                  <Content text={response.text} />
                </Button>
              ))}
            </ButtonSet>
          )
        ) : item.type === ITEM_TYPES.input ? (
          <>
            <Input
              label={item.solution}
              aria-labelledby={item.solution ? undefined : taskLabelId}
              value={inputValue}
              onChange={({ target: { value } }: ChangeEvent<HTMLInputElement>) => setInputValue(value)}
            />
            <Rating handleRating={(rating) => rate(rating, inputValue)} binary={deckConfig.binary} />
          </>
        ) : item.solution ? (
          !revealed ? (
            <ButtonSet>
              <Button onClick={() => setRevealed(true)}>
                <Icon name="point-down" />
                {getField(deckConfig, 'revealButton')}
              </Button>
            </ButtonSet>
          ) : null
        ) : (
          <Rating handleRating={rate} binary={deckConfig.binary} />
        )}
      </Card>
      {choiceReview ? (
        <Card>
          <Content text={choiceReview.solution} variant="fill" />
          <ButtonSet>
            <Button
              onClick={() =>
                rate(choiceReview.response.value, choiceReview.response.text, choiceReview.response.link)
              }
            >
              <Icon name="point-right" />
              {getField(deckConfig, 'continueButton')}
            </Button>
          </ButtonSet>
        </Card>
      ) : item.solution && revealed ? (
        <Card>
          <Content text={item.solution} variant="fill" />
          <Rating handleRating={rate} binary={deckConfig.binary} />
        </Card>
      ) : null}
    </div>
  );
};
