import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useLocation, useNavigate } from 'react-router';
import { ACTIVITY_PATH, HELP_PATH, MOSAIC_PATH } from '../../constants';
import { DECK_MODES } from '../../helpers/constants';
import { getField } from '../../helpers/get-field';
import { getPageTitle } from '../../helpers/get-page-title';
import type { AppDispatch, RootState } from '../../store';
import { setLightMode } from '../../store/actions';
import { selectActivityHistoryLength } from '../../store/selectors/select-activity-history';
import { selectStreakLength } from '../../store/selectors/select-streak-length';
import { Box } from '../../ui/box';
import { Button } from '../../ui/button';
import { Icon } from '../../ui/icon';
import { faceNumberToName } from '../../ui/icon/helpers/face-number-to-name';
import { IconName } from '../../ui/icon/types';
import { Link } from '../../ui/link';
import { pathIncludes } from '../../utils/path-includes';
import { showHelp } from '../help/helpers/show-help';
import { showActivity } from '../history/helpers/show-activity';
import { Localization } from '../localization';
import { showMosaic } from '../mosaic/helpers/show-mosaic';
import { Navigation } from '../navigation';
import { ratingToPercent } from '../rating/helpers/rating-to-percent';
import './style.scss';

export const Header = ({
  confirmReset,
  confirmingReset,
  lastRating,
  ratingAnimationKey,
}: {
  confirmReset: () => void;
  confirmingReset: boolean;
  lastRating?: number;
  ratingAnimationKey?: number;
}) => {
  const navigate = useNavigate();
  const { pathname: path } = useLocation();
  const dispatch = useDispatch<AppDispatch>();

  const initializing = useSelector((state: RootState) => state.kwyjibo.initializing);
  const lightMode = useSelector((state: RootState) => state.lightMode);
  const deckConfig = useSelector((state: RootState) => state.kwyjibo.deckConfig);
  const itemCount = useSelector((state: RootState) => state.kwyjibo.items.length);
  const remainingIds = useSelector((state: RootState) => state.kwyjibo.remainingIds);
  const pointBalance = useSelector((state: RootState) => state.pointBalance);
  const historyLength = useSelector(selectActivityHistoryLength);
  const streakLength = useSelector(selectStreakLength);

  const mosaicMode = pathIncludes(path, MOSAIC_PATH);
  const activityMode = pathIncludes(path, ACTIVITY_PATH);
  const helpMode = pathIncludes(path, HELP_PATH);
  const isActive = !initializing && !mosaicMode && !activityMode && !helpMode && remainingIds.length > 0;

  useEffect(() => {
    document.documentElement.dataset.theme = lightMode ? 'light' : 'dark';
  }, [lightMode]);

  useEffect(() => {
    document.title = getPageTitle(path, deckConfig);
  }, [deckConfig, path]);

  const ratingFace = lastRating ? faceNumberToName(lastRating) : '';
  let remainingMessage;
  if (remainingIds.length === itemCount) {
    remainingMessage = getField(deckConfig, 'cardsLoadedMessage', [itemCount, itemCount === 1]);
  } else {
    remainingMessage = getField(deckConfig, 'cardsRemainingMessage', [remainingIds.length, itemCount, itemCount === 1]);
  }

  return (
    <header className="header">
      <div className="header-core">
        <h1 className={`header-title${isActive ? ' header-title--active' : ''}`} aria-label="Kwyjibo" dir="ltr">
          <Link href={`/${deckConfig.language ?? ''}`} title={getField(deckConfig, 'homeMessage')}>
            <span className="header-title-part">Kwy</span>
            <span className="header-title-part">ji</span>
            <span className="header-title-part">bo</span>
          </Link>
        </h1>

        <div className="header-toolbar" dir="ltr">
          <div className="header-toolbar-group">
            <Button
              variant="text"
              title={getField(deckConfig, 'mosaicHint')}
              onClick={() => showMosaic(path, navigate)}
            >
              <Icon name="tile" />
              <span className="header-toolbar-text">{Math.floor(pointBalance).toLocaleString()}</span>
            </Button>
          </div>

          {historyLength > 0 && (
            <div className="header-toolbar-group">
              <Button
                variant="text"
                title={getField(deckConfig, 'streakHint')}
                onClick={() => showActivity(path, navigate)}
              >
                <Icon name="flame" />
                <span className="header-toolbar-text">{streakLength.toLocaleString()}</span>
              </Button>
            </div>
          )}

          {/* <div className="header-toolbar-group" style={{ gap: 0, background: '#000' }}>
            <Icon name="alo-font-pa" />
            <Icon name="alo-font-ma" />
            <Icon name="alo-font-ga" />
          </div> */}
        </div>

        <div className="header-toolbar header-toolbar--right" dir="ltr">
          <div className="header-toolbar-group">
            {(deckConfig.mode === DECK_MODES.shuffle ||
              deckConfig.mode === DECK_MODES.list ||
              deckConfig.mode === DECK_MODES.hunt) &&
            lastRating &&
            ratingFace ? (
              <Box
                key={ratingAnimationKey}
                className="header-toolbar-rating"
                role="img"
                title={`${getField(deckConfig, 'ratingMessage')} ${ratingToPercent(lastRating)}%`}
              >
                <Box variant={`icon ${ratingFace}-face`}>
                  <Icon name={`face-${ratingFace}` as IconName} />
                </Box>
              </Box>
            ) : null}

            <Localization />

            <Button
              variant="text"
              onClick={() => dispatch(setLightMode(!lightMode))}
              title={getField(deckConfig, 'lightModeMessage', [lightMode])}
            >
              <Icon name={lightMode ? 'moon' : 'sun'} />
            </Button>
          </div>

          <div className="header-toolbar-group">
            <Button
              variant="text help"
              onClick={() => showHelp(path, navigate)}
              title={getField(deckConfig, 'helpMessage')}
            >
              <Icon name="help" />
            </Button>

            <Navigation />
          </div>
        </div>
      </div>

      {!mosaicMode && !activityMode && !helpMode ? (
        <>
          {deckConfig.title ? <p className="header-title header-title--secondary">{deckConfig.title}</p> : null}

          {!initializing && remainingIds.length ? (
            <div className="header-info">
              {remainingMessage}
              {!confirmingReset ? (
                <Button variant="text" onClick={confirmReset} title={getField(deckConfig, 'resetButton')}>
                  <Icon name="reset" />
                </Button>
              ) : null}
            </div>
          ) : null}
        </>
      ) : null}
    </header>
  );
};
