import { useId, useState, type ChangeEvent } from 'react';
import { useSelector } from 'react-redux';
import { ITEM_TYPES } from '../../helpers/constants';
import { getField } from '../../helpers/get-field';
import { sortResponses } from '../../helpers/sort-responses';
import type { RootState } from '../../store';
import type { TaskItem } from '../../types';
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
import { getTextSize } from './helpers/get-text-size';
import './style.scss';

const getEventTime = () => Date.now();

export const Task = ({
  item,
  handleRating,
  hidden = false,
}: {
  item: TaskItem;
  handleRating: (rating: number, time: number, response?: string) => void;
  hidden?: boolean;
}) => {
  const configData = useSelector((state: RootState) => state.kwyjibo.configData);
  const [revealed, setRevealed] = useState(false);
  const [inputValue, setInputValue] = useState(item.default ?? '');
  const taskLabelId = useId();
  const validRating = item.rating >= 1 && item.rating < 5 ? item.rating : 0;
  const sortedResponses = sortResponses(item.responses);

  const rate = (rating: number, response?: string) => {
    setRevealed(false);
    setInputValue(item.default ?? '');
    handleRating(rating, getEventTime(), response);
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
              {validRating ? (
                <Box
                  variant={`icon ${faceNumberToName(validRating)}-face`}
                  role="img"
                  title={`${getField(configData, 'lastRatingMessage')} ${ratingToPercent(validRating)}%`}
                >
                  <Icon name={RATING_ICONS[Math.floor(validRating) - 1]} />
                </Box>
              ) : null}
            </>
          ) : undefined
        }
      >
        {item.task ? (
          <div id={taskLabelId} style={{ fontSize: getTextSize(item.task) }}>
            <Content text={item.task} />
          </div>
        ) : null}
        {item.type === ITEM_TYPES.choice && sortedResponses.length ? (
          <ButtonSet variant="responses">
            {sortedResponses.map((response, index) => (
              <Button key={`${index}: ${response.text}`} onClick={() => rate(response.value, response.text)}>
                <Content text={response.text} />
              </Button>
            ))}
          </ButtonSet>
        ) : item.type === ITEM_TYPES.input ? (
          <>
            <Input
              label={item.solution}
              aria-labelledby={item.solution ? undefined : taskLabelId}
              value={inputValue}
              onChange={({ target: { value } }: ChangeEvent<HTMLInputElement>) => setInputValue(value)}
            />
            <Rating handleRating={(rating) => rate(rating, inputValue)} binary={configData.binary} />
          </>
        ) : item.solution ? (
          revealed ? null : (
            <ButtonSet>
              <Button onClick={() => setRevealed(true)}>
                <Icon name="point-down" />
                {getField(configData, 'revealButton')}
              </Button>
            </ButtonSet>
          )
        ) : (
          <Rating handleRating={rate} binary={configData.binary} />
        )}
      </Card>
      {item.solution && revealed ? (
        <Card>
          <div style={{ fontSize: getTextSize(item.solution) }}>
            <Content text={item.solution} />
          </div>
          <Rating handleRating={rate} binary={configData.binary} />
        </Card>
      ) : null}
    </div>
  );
};
