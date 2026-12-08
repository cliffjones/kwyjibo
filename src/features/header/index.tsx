import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useLocation, useNavigate } from 'react-router';
import { ALTERNATION_PATTERN, DEFAULT_LANG, HELP_PATH, PLACEHOLDER_PATTERN } from '../../constants';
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
  const configData = useSelector((state: RootState) => state.kwyjibo.configData);
  const itemCount = useSelector((state: RootState) => state.kwyjibo.items.length);
  const remainingIds = useSelector((state: RootState) => state.kwyjibo.remainingIds);
  const pointBalance = useSelector((state: RootState) => state.pointBalance);
  const streakLength = useSelector(selectStreakLength);
  const currentLanguage = configData.language ?? DEFAULT_LANG;
  const languages = LANGUAGES.some(({ code }) => code === currentLanguage)
    ? LANGUAGES
    : [{ code: currentLanguage, name: currentLanguage }, ...LANGUAGES];

  const helpMode = path.split('/').includes(HELP_PATH);
  const isActive = !initializing && !helpMode && remainingIds.length > 0;

  useEffect(() => {
    document.documentElement.dataset.theme = lightMode ? 'light' : 'dark';
  }, [lightMode]);

  useEffect(() => {
    document.title = `Kwyjibo${configData.title !== undefined && configData.title !== '' ? `: ${configData.title}` : ''}`;
  }, [configData.title]);

  const ratingFace = lastRating ? faceNumberToName(lastRating) : '';
  let remainingMessage;
  if (remainingIds.length === itemCount) {
    remainingMessage = getField(configData, 'cardsLoadedMessage')
      .replace(PLACEHOLDER_PATTERN, itemCount.toString())
      .replace(ALTERNATION_PATTERN, itemCount === 1 ? '$1' : '$2');
  } else {
    remainingMessage = getField(configData, 'cardsRemainingMessage')
      .replace(PLACEHOLDER_PATTERN, remainingIds.length.toString())
      .replace(PLACEHOLDER_PATTERN, itemCount.toString())
      .replace(ALTERNATION_PATTERN, itemCount === 1 ? '$1' : '$2');
  }

  return (
    <header className="header">
      <h1 className={`header-title${isActive ? ' header-title--active' : ''}`} aria-label="Kwyjibo" dir="ltr">
        <Link href={`/k/${configData.language ?? ''}`} title={getField(configData, 'homeMessage')}>
          <span className="header-title-part">Kwy</span>
          <span className="header-title-part">ji</span>
          <span className="header-title-part">bo</span>
        </Link>
      </h1>
      {configData.title && !helpMode ? (
        <p className="header-title header-title--secondary">{configData.title}</p>
      ) : null}

      <div className="header-toolbar" dir="ltr">
        <div className="header-toolbar-group">
          <Button variant="text" onClick={() => showMosaic(path, navigate)} title={getField(configData, 'mosaicHint')}>
            <Icon name="tile" />
            <span className="header-toolbar-text">{Math.floor(pointBalance).toLocaleString()}</span>
          </Button>
        </div>

        {streakLength > 1 ? (
          <div className="header-toolbar-group">
            <Box
              aria-label={`${getField(configData, 'streakHint')}: ${streakLength.toLocaleString()}`}
              className="header-toolbar-group-unit"
              role="img"
              title={getField(configData, 'streakHint')}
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
          {lastRating && ratingFace ? (
            <Box
              key={ratingAnimationKey}
              className="header-toolbar-rating"
              role="img"
              title={`${getField(configData, 'ratingMessage')} ${ratingToPercent(lastRating)}%`}
            >
              <Box variant={`icon ${ratingFace}-face`}>
                <Icon name={`face-${ratingFace}` as IconName} />
              </Box>
            </Box>
          ) : null}

          <Selector
            icon="globe"
            title={getField(configData, 'languageMessage')}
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
            title={getField(configData, 'lightModeMessage').replace(ALTERNATION_PATTERN, lightMode ? '$1' : '$2')}
          >
            <Icon name={lightMode ? 'moon' : 'sun'} />
          </Button>
        </div>

        <div className="header-toolbar-group">
          <Button
            variant="text help"
            onClick={() => showHelp(path, navigate)}
            title={getField(configData, 'helpMessage')}
          >
            <Icon name="help" />
          </Button>
        </div>
      </div>

      {!initializing && !helpMode && remainingIds.length ? (
        <div className="header-info">
          {remainingMessage}
          {!confirmingReset ? (
            <Button variant="text" onClick={confirmReset} title={getField(configData, 'resetButton')}>
              <Icon name="reset" />
            </Button>
          ) : null}
        </div>
      ) : null}
    </header>
  );
};
