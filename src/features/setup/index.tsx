import { type ChangeEvent } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getField } from '../../helpers/get-field';
import { parseFileData } from '../../helpers/parse-file-data';
import type { AppDispatch, RootState } from '../../store';
import { selectTopics, startDeck } from '../../store/actions';
import { selectAvailableTopics } from '../../store/selectors/select-available-topics';
import { selectItemCounts } from '../../store/selectors/select-item-counts';
import { Button } from '../../ui/button';
import { ButtonSet } from '../../ui/button/button-set';
import { Card } from '../../ui/card';
import { Content } from '../../ui/content';
import { Icon } from '../../ui/icon';
import { Input } from '../../ui/input';
import { Option } from '../../ui/option';
import { OptionList } from '../../ui/option/option-list';
import { hasRemoteBlock } from './helpers/has-remote-block';
import { parseCustomData } from './helpers/parse-custom-data';
import { resolveRemoteText } from './helpers/resolve-remote-text';

export const Setup = ({
  customData,
  handleTextChange,
}: {
  customData: string;
  handleTextChange: (event: ChangeEvent<HTMLTextAreaElement>) => void;
}) => {
  const dispatch = useDispatch<AppDispatch>();

  const deckConfig = useSelector((state: RootState) => state.kwyjibo.deckConfig);
  const persistedCustomData = useSelector((state: RootState) => state.kwyjibo.customData);
  const availableTopics = useSelector(selectAvailableTopics);
  const itemCounts = useSelector(selectItemCounts);
  const selectedTopics = useSelector((state: RootState) => state.kwyjibo.selectedTopics);

  const toggleTopic = (key: string) => {
    const nextSelection = selectedTopics.includes(key)
      ? selectedTopics.filter((value) => value !== key)
      : [...selectedTopics, key];
    dispatch(selectTopics(nextSelection));
  };

  const handleStartDeck = async () => {
    const startCustomData = deckConfig.locked
      ? ''
      : customData === persistedCustomData
        ? customData
        : persistedCustomData;

    if (!hasRemoteBlock(startCustomData) && !/https?:\/\//i.test(startCustomData)) {
      const parsedCustomData = parseFileData(startCustomData);
      dispatch(startDeck({ customData: startCustomData, resolvedCustomData: startCustomData, parsedCustomData }));
      return;
    }

    const resolvedCustomData = await resolveRemoteText(startCustomData);
    const parsedCustomData = await parseCustomData(startCustomData);
    dispatch(startDeck({ customData: startCustomData, resolvedCustomData, parsedCustomData }));
  };

  return (
    <Card heading={getField(deckConfig, 'heading')}>
      {deckConfig.intro ? <Content text={deckConfig.intro} variant="fill" /> : null}

      {!deckConfig.locked ? (
        <>
          {availableTopics.length ? (
            <OptionList label={getField(deckConfig, 'preloadedDataHeading')}>
              {availableTopics.map(({ key, label }) => {
                let itemCountText = '';
                if (itemCounts[key] > 1) {
                  itemCountText = ` (${itemCounts[key]})`;
                }
                return (
                  <Option
                    key={key}
                    value={key}
                    label={`${label}${itemCountText}`}
                    checked={selectedTopics.includes(key)}
                    onChange={() => toggleTopic(key)}
                  />
                );
              })}
            </OptionList>
          ) : null}

          <Input
            variant="long"
            label={getField(deckConfig, 'customDataHeading')}
            placeholder={getField(deckConfig, 'customDataPlaceholder')}
            value={customData}
            onChange={handleTextChange}
          />
        </>
      ) : null}

      <ButtonSet>
        <Button
          disabled={deckConfig.locked ? !availableTopics.length : !selectedTopics.length && !customData}
          onClick={handleStartDeck}
        >
          <Icon name="point-right" />
          {getField(deckConfig, 'startButton')}
        </Button>
      </ButtonSet>
    </Card>
  );
};
