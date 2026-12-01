import type { ReactNode } from 'react';
import { useSelector } from 'react-redux';
import { getField } from '../../processing/get-field';
import { ratingToPercent } from '../../processing/rating-to-percent';
import { RootState } from '../../store';
import { Box } from '../../ui/box';
import { Button } from '../../ui/button';
import { Content } from '../../ui/content';
import { Icon } from '../../ui/icon';
import { faceNumberToName } from '../../ui/icon/helpers/face-number-to-name';
import { RATING_ICONS } from '../rating/constants';
import { getTextSize } from './helpers/get-text-size';
import './style.scss';

export const Card = ({
  children,
  heading,
  intro,
  content,
  contentId,
  rating,
  topic,
  shareHint,
  onShare,
  closeHint,
  onClose,
}: {
  children?: ReactNode;
  heading?: string;
  intro?: string;
  content?: string;
  contentId?: string;
  rating?: number;
  topic?: string;
  shareHint?: string;
  onShare?: () => void;
  closeHint?: string;
  onClose?: () => void;
}) => {
  const configData = useSelector((state: RootState) => state.kwyjibo.configData);

  const validRating = rating && rating >= 1 && rating < 5 ? rating : 0;

  return (
    <section className={`card${topic ? ' card--has-topic' : ''}`}>
      <div className="card-toolbar" dir="ltr">
        {topic ? (
          <div className="card-topic" dir="auto">
            {topic}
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
      </div>

      <div className="card-toolbar card-toolbar--right" dir="ltr">
        {onShare ? (
          <Button variant="text" onClick={onShare} title={shareHint || getField(configData, 'mosaicShareHint')}>
            <Icon name="share" />
          </Button>
        ) : null}

        {onClose ? (
          <Button variant="text" onClick={onClose} title={closeHint || getField(configData, 'mosaicCloseHint')}>
            <Icon name="x" />
          </Button>
        ) : null}
      </div>

      {heading ? <h2 className="card-heading">{heading}</h2> : null}

      {intro ? <Content text={intro} /> : null}

      {content ? (
        <div id={contentId} style={{ fontSize: getTextSize(content) }}>
          <Content text={content} />
        </div>
      ) : null}

      {children}
    </section>
  );
};
