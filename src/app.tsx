import { Suspense, lazy, useState, type ChangeEvent } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router';
import { ACTIVITY_PATH, HELP_PATH, MOSAIC_PATH } from './constants';
import { Footer } from './features/footer';
import { Header } from './features/header';
import { hideHelp } from './features/help/helpers/hide-help';
import { hideActivity } from './features/history/helpers/hide-activity';
import { Mosaic } from './features/mosaic';
import { copyMosaicUrl } from './features/mosaic/helpers/copy-mosaic-url';
import { decodeMosaic } from './features/mosaic/helpers/decode-mosaic';
import { hideMosaic } from './features/mosaic/helpers/hide-mosaic';
import { Results } from './features/results';
import { Setup } from './features/setup';
import { Task } from './features/task';
import { getSecondaryContent } from './features/task/helpers/get-secondary-content';
import { TaskTable } from './features/task/task-table';
import { DECK_MODES, K_DELIMS } from './helpers/constants';
import { getField } from './helpers/get-field';
import { useScrollPosition } from './hooks/use-scroll-position';
import { type AppDispatch, type RootState } from './store';
import { reset, respond, setCustomData } from './store/actions';
import { getTopicKey } from './store/helpers/get-topic-key';
import './style/index.scss';
import { Button } from './ui/button';
import { ButtonSet } from './ui/button/button-set';
import { Card } from './ui/card';
import { Content } from './ui/content';
import { Icon } from './ui/icon';
import { Input } from './ui/input';
import { looseSearch } from './utils/loose-search';
import { pathIncludes } from './utils/path-includes';
import { pathToSegments } from './utils/path-to-segments';

const History = lazy(() => import('./features/history').then(({ History }) => ({ default: History })));

export const App = ({ path }: { path: string }) => {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();

  const initializing = useSelector((state: RootState) => state.kwyjibo.initializing);
  useScrollPosition(path, initializing);
  const customData = useSelector((state: RootState) => state.kwyjibo.customData);
  const deckConfig = useSelector((state: RootState) => state.kwyjibo.deckConfig);
  const items = useSelector((state: RootState) => state.kwyjibo.items);
  const remainingIds = useSelector((state: RootState) => state.kwyjibo.remainingIds);
  const currentId = useSelector((state: RootState) => state.kwyjibo.currentId);
  const currentItem = useSelector((state: RootState) => state.kwyjibo.items.find(({ id }) => id === currentId));
  const pointBalance = useSelector((state: RootState) => state.pointBalance);
  const mosaicTiles = useSelector((state: RootState) => state.mosaic.tiles);

  const [confirmingReset, setConfirmingReset] = useState(false);
  const [lastRating, setLastRating] = useState(0);
  const [ratingAnimationKey, setRatingAnimationKey] = useState(0);
  const [endTime, setEndTime] = useState(0);
  const [searchValue, setSearchValue] = useState('');

  const mosaicMode = pathIncludes(path, MOSAIC_PATH);
  const mosaicEditable = pointBalance >= 1;
  const mosaicCode = pathToSegments(path)
    .find((segment) => segment.startsWith(`${MOSAIC_PATH}${K_DELIMS.namespace}`))
    ?.slice(`${MOSAIC_PATH}${K_DELIMS.namespace}`.length);
  const sharedMosaicCode = mosaicCode && decodeMosaic(mosaicCode) ? mosaicCode : undefined;
  const activityMode = pathIncludes(path, ACTIVITY_PATH);
  const helpMode = pathIncludes(path, HELP_PATH);

  const handleRating = (rating: number, time: number, response?: string, link?: string, itemId?: number) => {
    setLastRating(rating);
    setRatingAnimationKey((value) => value + 1);
    setEndTime(time);
    dispatch(respond({ rating, response, link, itemId }));
  };

  const confirmReset = () => {
    if (deckConfig.mode === DECK_MODES.table || deckConfig.mode === DECK_MODES.search) {
      void handleReset();
      return;
    }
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
      setSearchValue('');
    }
  };

  const shareMosaic = async () => await copyMosaicUrl(mosaicTiles, window.location.href, deckConfig);

  return (
    <main className="app" data-path={path}>
      <Header
        confirmReset={confirmReset}
        confirmingReset={confirmingReset}
        lastRating={lastRating}
        ratingAnimationKey={ratingAnimationKey}
      />

      <div className="app-content" hidden={mosaicMode || activityMode || helpMode}>
        <>
          {initializing ? (
            <>
              <Setup
                customData={customData}
                handleTextChange={({ target: { value } }) => dispatch(setCustomData(value))}
              />

              <Suspense fallback={null}>
                <History />
              </Suspense>
            </>
          ) : (
            <>
              {confirmingReset ? (
                <Card>
                  <Content text={getField(deckConfig, 'resetConfirmation')} variant="fill" />
                  <ButtonSet>
                    <Button variant="yes" onClick={handleReset}>
                      <Icon name="check" />
                      {getField(deckConfig, 'yesButton')}
                    </Button>
                    <Button variant="no" onClick={cancelReset}>
                      <Icon name="x" />
                      {getField(deckConfig, 'noButton')}
                    </Button>
                  </ButtonSet>
                </Card>
              ) : null}
              {remainingIds.length && currentItem ? (
                deckConfig.mode === DECK_MODES.table || deckConfig.mode === DECK_MODES.search ? (
                  <>
                    {deckConfig.mode === DECK_MODES.search ? (
                      <Card>
                        <Input
                          label={getField(deckConfig, 'searchLabel')}
                          value={searchValue}
                          onChange={({ target: { value } }: ChangeEvent<HTMLInputElement>) => setSearchValue(value)}
                        />
                      </Card>
                    ) : null}
                    {Array.from(
                      [...remainingIds]
                        .map((id) => items.find((item) => item.id === id))
                        .filter((item): item is NonNullable<typeof item> => item != null)
                        .reduce<Map<string, typeof items>>((tables, item) => {
                          const key = getTopicKey(item);
                          tables.set(key, [...(tables.get(key) ?? []), item]);
                          return tables;
                        }, new Map())
                        .entries(),
                    ).map(([key, tableItems]) => {
                      const visibleItems =
                        deckConfig.mode === DECK_MODES.search
                          ? tableItems.filter((item) =>
                              looseSearch(`${item.task} ${getSecondaryContent(item)}`, searchValue),
                            )
                          : tableItems;

                      return visibleItems.length ? <TaskTable key={key} items={visibleItems} /> : null;
                    })}
                  </>
                ) : deckConfig.mode === DECK_MODES.list || deckConfig.mode === DECK_MODES.book ? (
                  remainingIds.map((id) => {
                    const item = items.find((task) => task.id === id);
                    return item ? (
                      <Task
                        key={item.id}
                        item={item}
                        handleRating={(rating, time, response, link) =>
                          handleRating(rating, time, response, link, item.id)
                        }
                        hidden={confirmingReset}
                      />
                    ) : null;
                  })
                ) : (
                  <Task key={currentItem.id} item={currentItem} handleRating={handleRating} hidden={confirmingReset} />
                )
              ) : !confirmingReset ? (
                <Results endTime={endTime} handleReset={handleReset} />
              ) : null}
            </>
          )}
        </>
      </div>

      {mosaicMode ? (
        <>
          {sharedMosaicCode && (
            <Card
              heading={getField(deckConfig, 'sharedMosaicHeading')}
              rightToolbar={
                <Button
                  variant="text"
                  title={getField(deckConfig, 'mosaicCloseHint')}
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
            heading={getField(deckConfig, 'mosaicHeading')}
            rightToolbar={
              <>
                <Button variant="text" title={getField(deckConfig, 'mosaicShareHint')} onClick={shareMosaic}>
                  <Icon name="share" />
                </Button>
                <Button
                  variant="text"
                  title={getField(deckConfig, 'mosaicCloseHint')}
                  onClick={() => hideMosaic(path, navigate)}
                >
                  <Icon name="x" />
                </Button>
              </>
            }
          >
            {!mosaicEditable ? <Content text={getField(deckConfig, 'mosaicIntro')} /> : null}
            <Mosaic editable={mosaicEditable} />
          </Card>
        </>
      ) : null}

      {activityMode ? (
        <Suspense fallback={null}>
          <History
            activity
            showEmpty
            rightToolbar={
              <Button
                variant="text"
                title={getField(deckConfig, 'closeHint')}
                onClick={() => hideActivity(path, navigate)}
              >
                <Icon name="x" />
              </Button>
            }
          />
        </Suspense>
      ) : null}

      {helpMode ? (
        <Card
          heading={getField(deckConfig, 'helpHeading')}
          rightToolbar={
            <Button
              variant="text"
              title={getField(deckConfig, 'helpCloseHint')}
              onClick={() => hideHelp(path, navigate)}
            >
              <Icon name="x" />
            </Button>
          }
        >
          <Content text={getField(deckConfig, 'help')} />
        </Card>
      ) : null}

      <Footer />
    </main>
  );
};
