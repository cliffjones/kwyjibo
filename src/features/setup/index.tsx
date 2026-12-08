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

  const configData = useSelector((state: RootState) => state.kwyjibo.configData);
  const persistedCustomData = useSelector((state: RootState) => state.kwyjibo.customData);
  const availableTopics = useSelector(selectAvailableTopics);
  const itemCounts = useSelector(selectItemCounts);
  const selectedTopics = useSelector((state: RootState) => state.kwyjibo.selectedTopics);

  const toggleTopic = (topic: string) => {
    const nextSelection = selectedTopics.includes(topic)
      ? selectedTopics.filter((value) => value !== topic)
      : [...selectedTopics, topic];
    dispatch(selectTopics(nextSelection));
  };

  const handleStartDeck = async () => {
    const startCustomData = configData.locked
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
    <Card heading={getField(configData, 'heading')}>
      {configData.intro ? <Content text={configData.intro} /> : null}

      {!configData.locked ? (
        <>
          {availableTopics.length ? (
            <OptionList label={getField(configData, 'preloadedDataHeading')}>
              {availableTopics.map((topic) => {
                let itemCountText = '';
                if (itemCounts[topic] > 1) {
                  itemCountText = ` (${itemCounts[topic]})`;
                }
                return (
                  <Option
                    key={topic}
                    value={topic}
                    label={`${topic}${itemCountText}`}
                    checked={selectedTopics.includes(topic)}
                    onChange={() => toggleTopic(topic)}
                  />
                );
              })}
            </OptionList>
          ) : null}

          <Input
            variant="long"
            label={getField(configData, 'customDataHeading')}
            placeholder={getField(configData, 'customDataPlaceholder')}
            value={customData}
            onChange={handleTextChange}
          />
        </>
      ) : null}

      <ButtonSet>
        <Button disabled={!selectedTopics.length && (configData.locked || !customData)} onClick={handleStartDeck}>
          <Icon name="point-right" />
          {getField(configData, 'startButton')}
        </Button>
      </ButtonSet>
    </Card>
  );
};
