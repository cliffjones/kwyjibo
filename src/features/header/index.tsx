import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useLocation, useNavigate } from 'react-router';
import { ALTERNATION_PATTERN, DEFAULT_LANG, HELP_PATH, PLACEHOLDER_PATTERN } from '../../constants';
import { DECK_MODES } from '../../helpers/constants';
import { getField } from '../../helpers/get-field';
import type { AppDispatch, RootState } from '../../store';
import { setLightMode } from '../../store/actions';
import { selectStreakLength } from '../../store/selectors/select-streak-length';
import { Box } from '../../ui/box';
import { Button } from '../../ui/button';
import { Icon } from '../../ui/icon';
import { faceNumberToName } from '../../ui/icon/helpers/face-number-to-name';
import { IconName } from '../../ui/icon/types';
import { Link } from '../../ui/link';
import { Selector } from '../../ui/selector';
import { showHelp } from '../help/helpers/show-help';
import { showMosaic } from '../mosaic/helpers/show-mosaic';
import { ratingToPercent } from '../rating/helpers/rating-to-percent';
import { LANGUAGES } from './constants';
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
  const streakLength = useSelector(selectStreakLength);
  const currentLanguage = deckConfig.language ?? DEFAULT_LANG;
  const languages = LANGUAGES.some(({ code }) => code === currentLanguage)
    ? LANGUAGES
    : [{ code: currentLanguage, name: currentLanguage }, ...LANGUAGES];

  const helpMode = path.split('/').includes(HELP_PATH);
  const isActive = !initializing && !helpMode && remainingIds.length > 0;

  useEffect(() => {
    document.documentElement.dataset.theme = lightMode ? 'light' : 'dark';
  }, [lightMode]);

  useEffect(() => {
    document.title = `Kwyjibo${deckConfig.title !== undefined && deckConfig.title !== '' ? `: ${deckConfig.title}` : ''}`;
  }, [deckConfig.title]);

  const ratingFace = lastRating ? faceNumberToName(lastRating) : '';
  let remainingMessage;
  if (remainingIds.length === itemCount) {
    remainingMessage = getField(deckConfig, 'cardsLoadedMessage')
      .replace(PLACEHOLDER_PATTERN, itemCount.toString())
      .replace(ALTERNATION_PATTERN, itemCount === 1 ? '$1' : '$2');
  } else {
    remainingMessage = getField(deckConfig, 'cardsRemainingMessage')
      .replace(PLACEHOLDER_PATTERN, remainingIds.length.toString())
      .replace(PLACEHOLDER_PATTERN, itemCount.toString())
      .replace(ALTERNATION_PATTERN, itemCount === 1 ? '$1' : '$2');
  }

  return (
    <header className="header">
      <h1 className={`header-title${isActive ? ' header-title--active' : ''}`} aria-label="Kwyjibo" dir="ltr">
        <Link href={`/k/${deckConfig.language ?? ''}`} title={getField(deckConfig, 'homeMessage')}>
          <span className="header-title-part">Kwy</span>
          <span className="header-title-part">ji</span>
          <span className="header-title-part">bo</span>
        </Link>
      </h1>
      {deckConfig.title && !helpMode ? (
        <p className="header-title header-title--secondary">{deckConfig.title}</p>
      ) : null}

      <div className="header-toolbar" dir="ltr">
        <div className="header-toolbar-group">
          <Button variant="text" onClick={() => showMosaic(path, navigate)} title={getField(deckConfig, 'mosaicHint')}>
            <Icon name="tile" />
            <span className="header-toolbar-text">{Math.floor(pointBalance).toLocaleString()}</span>
          </Button>
        </div>

        {streakLength > 1 ? (
          <div className="header-toolbar-group">
            <Box
              aria-label={`${getField(deckConfig, 'streakHint')}: ${streakLength.toLocaleString()}`}
              className="header-toolbar-group-unit"
              role="img"
              title={getField(deckConfig, 'streakHint')}
            >
              <Box variant="inline icon">
                <Icon name="flame" />
              </Box>
              <span className="header-toolbar-text">{streakLength.toLocaleString()}</span>
            </Box>
          </div>
        ) : null}
      </div>

      <div className="header-toolbar header-toolbar--right" dir="ltr">
        <div className="header-toolbar-group">
          {(deckConfig.mode === DECK_MODES.shuffle || deckConfig.mode === DECK_MODES.list) && lastRating && ratingFace ? (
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

          <Selector
            icon="globe"
            title={getField(deckConfig, 'languageMessage')}
            onChange={({ currentTarget }) =>
              navigate(currentTarget.value === DEFAULT_LANG ? '/' : `/${currentTarget.value}`)
            }
            value={currentLanguage}
          >
            {languages.map(({ code, name }) => (
              <option key={code} value={code}>
                {name}
              </option>
            ))}
          </Selector>

          <Button
            variant="text"
            onClick={() => dispatch(setLightMode(!lightMode))}
            title={getField(deckConfig, 'lightModeMessage').replace(ALTERNATION_PATTERN, lightMode ? '$1' : '$2')}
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
        </div>
      </div>

      {!initializing && !helpMode && remainingIds.length ? (
        <div className="header-info">
          {remainingMessage}
          {!confirmingReset ? (
            <Button variant="text" onClick={confirmReset} title={getField(deckConfig, 'resetButton')}>
              <Icon name="reset" />
            </Button>
          ) : null}
        </div>
      ) : null}
    </header>
  );
};
