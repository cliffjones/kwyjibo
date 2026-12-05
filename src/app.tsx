import { Suspense, lazy, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router';
import { HELP_PATH, MOSAIC_PATH } from './constants';
import { Footer } from './features/footer';
import { Header } from './features/header';
import { hideHelp } from './features/help/helpers/hide-help';
import { Mosaic } from './features/mosaic';
import { copyMosaicUrl } from './features/mosaic/helpers/copy-mosaic-url';
import { decodeMosaic } from './features/mosaic/helpers/decode-mosaic';
import { hideMosaic } from './features/mosaic/helpers/hide-mosaic';
import { Setup } from './features/setup';
import { Task } from './features/task';
import { DECK_MODES, K_DELIMS } from './helpers/constants';
import { getField } from './helpers/get-field';
import { getResults } from './helpers/get-results';
import { useScrollPosition } from './hooks/use-scroll-position';
import { reset, respond, setCustomData, type AppDispatch, type RootState } from './store';
import './style/index.scss';
import { Button } from './ui/button';
import { ButtonSet } from './ui/button/button-set';
import { Card } from './ui/card';
import { Content } from './ui/content';
import { Icon } from './ui/icon';

const History = lazy(() => import('./features/history').then(({ History }) => ({ default: History })));

export const App = ({ path }: { path: string }) => {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();

  const initializing = useSelector((state: RootState) => state.kwyjibo.initializing);
  useScrollPosition(path, initializing);
  const customData = useSelector((state: RootState) => state.kwyjibo.customData);
  const configData = useSelector((state: RootState) => state.kwyjibo.configData);
  const items = useSelector((state: RootState) => state.kwyjibo.items);
  const remainingIds = useSelector((state: RootState) => state.kwyjibo.remainingIds);
  const itemCount = items.length;
  const currentId = useSelector((state: RootState) => state.kwyjibo.currentId);
  const currentItem = useSelector((state: RootState) => state.kwyjibo.items.find(({ id }) => id === currentId));
  const startTime = useSelector((state: RootState) => state.kwyjibo.startTime);
  const ratingTotal = useSelector((state: RootState) => state.kwyjibo.ratingTotal);
  const ratingCount = useSelector((state: RootState) => state.kwyjibo.ratingCount);
  const history = useSelector((state: RootState) => state.kwyjibo.history);
  const pointBalance = useSelector((state: RootState) => state.pointBalance);
  const mosaicTiles = useSelector((state: RootState) => state.mosaic.tiles);

  const [confirmingReset, setConfirmingReset] = useState(false);
  const [lastRating, setLastRating] = useState(0);
  const [ratingAnimationKey, setRatingAnimationKey] = useState(0);
  const [endTime, setEndTime] = useState(0);

  const helpMode = path.split('/').includes(HELP_PATH);
  const mosaicSegments = path
    .split('/')
    .filter(Boolean)
    .filter((segment) => segment === MOSAIC_PATH || segment.startsWith(`${MOSAIC_PATH}${K_DELIMS.namespace}`));
  const mosaicMode = mosaicSegments.length > 0;
  const mosaicEditable = pointBalance >= 1;
  const mosaicCode = mosaicSegments
    .find((segment) => segment.startsWith(`m${K_DELIMS.namespace}`))
    ?.slice(`m${K_DELIMS.namespace}`.length);
  const sharedMosaicCode = mosaicCode && decodeMosaic(mosaicCode) ? mosaicCode : undefined;

  const handleRating = (rating: number, time: number, response?: string, itemId?: number) => {
    setLastRating(rating);
    setRatingAnimationKey((value) => value + 1);
    setEndTime(time);
    dispatch(respond({ rating, response, itemId }));
  };

  const confirmReset = () => {
    setConfirmingReset(true);
  };

  const cancelReset = () => {
    setConfirmingReset(false);
  };

  const handleReset = async () => {
    const result = await dispatch(reset(path));
    if (reset.fulfilled.match(result)) {
      setConfirmingReset(false);
      setEndTime(0);
    }
  };

  const shareMosaic = async () => await copyMosaicUrl(mosaicTiles, window.location.href, configData);

  return (
    <main className="app" data-path={path}>
      <Header
        confirmReset={confirmReset}
        confirmingReset={confirmingReset}
        lastRating={lastRating}
        ratingAnimationKey={ratingAnimationKey}
      />

      {helpMode ? (
        <Card
          heading={getField(configData, 'helpHeading')}
          rightToolbar={
            <Button
              variant="text"
              title={getField(configData, 'helpCloseHint')}
              onClick={() => hideHelp(path, navigate)}
            >
              <Icon name="x" />
            </Button>
          }
        >
          <Content text={getField(configData, 'help')} />
        </Card>
      ) : null}

      <div className="app-content" hidden={helpMode}>
        {mosaicMode ? (
          <>
            {sharedMosaicCode && (
              <Card
                heading={getField(configData, 'sharedMosaicHeading')}
                rightToolbar={
                  <Button
                    variant="text"
                    title={getField(configData, 'mosaicCloseHint')}
                    onClick={() => hideMosaic(path, navigate)}
                  >
                    <Icon name="x" />
                  </Button>
                }
              >
                <Mosaic code={sharedMosaicCode} />
              </Card>
            )}

            <Card
              heading={getField(configData, 'mosaicHeading')}
              rightToolbar={
                <>
                  <Button variant="text" title={getField(configData, 'mosaicShareHint')} onClick={shareMosaic}>
                    <Icon name="share" />
                  </Button>
                  <Button
                    variant="text"
                    title={getField(configData, 'mosaicCloseHint')}
                    onClick={() => hideMosaic(path, navigate)}
                  >
                    <Icon name="x" />
                  </Button>
                </>
              }
            >
              {!mosaicEditable ? <Content text={getField(configData, 'mosaicIntro')} /> : null}
              <Mosaic editable={mosaicEditable} />
            </Card>
          </>
        ) : (
          <>
            {initializing ? (
              <>
                <Setup
                  customData={customData}
                  handleTextChange={({ target: { value } }) => dispatch(setCustomData(value))}
                />

                {history.length ? (
                  <Suspense fallback={null}>
                    <History />
                  </Suspense>
                ) : null}
              </>
            ) : (
              <>
                {confirmingReset ? (
                  <Card heading={getField(configData, 'resetConfirmation')}>
                    <ButtonSet>
                      <Button variant="yes" onClick={handleReset}>
                        <Icon name="check" />
                        {getField(configData, 'yesButton')}
                      </Button>
                      <Button variant="no" onClick={cancelReset}>
                        <Icon name="x" />
                        {getField(configData, 'noButton')}
                      </Button>
                    </ButtonSet>
                  </Card>
                ) : null}
                {remainingIds.length && currentItem ? (
                  configData.mode === DECK_MODES.list ? (
                    remainingIds.map((id) => {
                      const item = items.find((task) => task.id === id);
                      return item ? (
                        <Task
                          key={item.id}
                          item={item}
                          handleRating={(rating, time, response) => handleRating(rating, time, response, item.id)}
                          hidden={confirmingReset}
                        />
                      ) : null;
                    })
                  ) : (
                    <Task
                      key={currentItem.id}
                      item={currentItem}
                      handleRating={handleRating}
                      hidden={confirmingReset}
                    />
                  )
                ) : !confirmingReset ? (
                  <Card heading={getResults(itemCount, ratingTotal, ratingCount, startTime, endTime, configData)}>
                    <ButtonSet>
                      <Button onClick={handleReset}>
                        <Icon name="reset" />
                        {getField(configData, 'resetButton')}
                      </Button>
                    </ButtonSet>
                  </Card>
                ) : null}
              </>
            )}
          </>
        )}
      </div>

      <Footer />
    </main>
  );
};
