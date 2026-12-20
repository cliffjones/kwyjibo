import type { DeckConfig, ResponseData, TaskData } from '../types';
import { extractLineConfig } from '../ui/content/helpers/extract-line-config';
import { coerceConfig } from '../utils/coerce-config';
import { isPlainObject } from '../utils/is-plain-object';
import { DECK_MODES, ITEM_TYPES, K_DELIMS } from './constants';
import { extractResponseConfig } from './extract-response-config';
import { isDeckConfig } from './is-deck-config';
import { isTaskData } from './is-task-data';
import { normalizeDataText } from './normalize-data-text';
import { orderDeckItems } from './order-deck-items';
import { parseJson } from './parse-json';
import { trimDataText } from './trim-data-text';

const deckFields = {
  strings: [
    'language',
    'languageMessage',
    'lightModeMessage',
    'helpMessage',
    'helpHeading',
    'helpCloseHint',
    'help',
    'homeMessage',
    'mosaicHint',
    'streakHint',
    'mosaicHeading',
    'sharedMosaicHeading',
    'mosaicShareHint',
    'mosaicCloseHint',
    'mosaicIntro',
    'mosaicOptionsPrompt',
    'eraserMessage',
    'title',
    'heading',
    'cardsLoadedMessage',
    'cardsRemainingMessage',
    'intro',
    'preloadedDataHeading',
    'customDataHeading',
    'customDataPlaceholder',
    'searchLabel',
    'startButton',
    'historyHeading',
    'actionsLabel',
    'revealButton',
    'continueButton',
    'resetButton',
    'resetConfirmation',
    'yesButton',
    'noButton',
    'ratingPrompt',
    'ratingLabel1',
    'ratingLabel2',
    'ratingLabel3',
    'ratingLabel4',
    'ratingLabel5',
    'huntRatingPrompt',
    'binaryRatingLabel',
    'ratingMessage',
    'lastRatingMessage',
    'seconds',
    'minutes',
    'hours',
    'days',
    'noCardsMessage',
    'resultsMessage',
    'binaryResultsMessage',
    'bookResultsMessage',
    'huntResultsMessage',
    'huntNoResultsMessage',
    'closeHint',
    'byline',
    'donationMessage',
    'unableToSaveAppStateMessage',
    'clipboardUnavailableMessage',
    'mosaicUrlCopiedMessage',
    'mode',
  ],
  booleans: ['binary', 'ordered', 'locked'],
} satisfies { strings: (keyof DeckConfig)[]; booleans: (keyof DeckConfig)[] };

const taskFields = {
  strings: ['task', 'type', 'solution', 'key', 'default', 'topic'],
  numbers: ['order', 'topicOrder', 'score'],
} satisfies { strings: (keyof TaskData)[]; numbers: (keyof TaskData)[] };

const responseFields = {
  strings: ['text', 'link'],
  numbers: ['value', 'order'],
} satisfies { strings: (keyof ResponseData)[]; numbers: (keyof ResponseData)[] };

// Parses a K-format data string into a configuration object and an array of task objects.
export const parseFileData = (data: string): [DeckConfig, ...TaskData[]] => {
  let newData = trimDataText(data);
  let deckConfig: DeckConfig = {};
  const ordered = () => deckConfig.ordered === true || deckConfig.mode === DECK_MODES.book;

  // If the data looks like a JSON array, treat it as such.
  if (newData.startsWith('[')) {
    const parsedData = parseJson(newData);
    if (Array.isArray(parsedData) && parsedData.length) {
      if (isPlainObject(parsedData[0])) {
        const parsedConfig = coerceConfig(parsedData.shift(), deckFields);
        if (isDeckConfig(parsedConfig)) {
          deckConfig = parsedConfig;
        }
      }
      const taskData = parsedData.map((item) => {
        if (!isPlainObject(item)) {
          return item;
        }
        const task = coerceConfig(item, taskFields);
        if (!Array.isArray(task.responses)) {
          return task;
        }
        return {
          ...task,
          responses: task.responses.map((response, index) => {
            if (!isPlainObject(response)) {
              return response;
            }
            const parsedResponse = coerceConfig(response, responseFields);
            return {
              ...parsedResponse,
              value: parsedResponse.value ?? (parsedResponse.link ? 5 : index ? 1 : 5),
              order: parsedResponse.order ?? 0,
            };
          }),
        };
      });
      if (taskData.every(isTaskData)) {
        return [deckConfig, ...orderDeckItems(deckConfig, taskData)];
      }
    }
  }

  // If the data starts with a JSON object, parse that separately.
  if (newData.startsWith('{')) {
    const closingPos = /\}(?:[ \t]*)(?=$)/m.exec(newData)?.index ?? -1;
    if (closingPos > 0) {
      const parsedObject = parseJson(newData.slice(0, closingPos + 1));
      if (isPlainObject(parsedObject)) {
        const parsedConfig = coerceConfig(parsedObject, deckFields);
        if (isDeckConfig(parsedConfig)) {
          deckConfig = parsedConfig;
          newData = trimDataText(newData.slice(closingPos + 1));
        }
      }
    }
  }

  // Break the remaining data down into blocks separated by blank lines.
  const blocks = normalizeDataText(newData)
    .split('\n')
    .reduce<string[][]>((result, line) => {
      if (line.trim() === '') {
        if (result[result.length - 1]?.length) {
          result.push([]);
        }
      } else {
        if (result.length === 0) {
          result.push([]);
        }
        result[result.length - 1].push(trimDataText(line));
      }
      return result;
    }, [])
    .filter((block) => block.length > 0);

  // Step through each block to process it as a task item.
  const items: TaskData[] = [];
  let topic = '';
  let topicOrder: number | undefined;
  let topicIndex = 0;
  let taskIndex = 0;
  blocks.forEach((block) => {
    const firstLine = extractLineConfig(block[0]);
    const layoutConfig = ['left', 'right', 'start', 'end']
      .filter((key) => firstLine.config?.[key as keyof typeof firstLine.config] === true)
      .join(', ');
    const task = layoutConfig
      ? `{${layoutConfig}}${firstLine.content.startsWith(' ') ? '' : ' '}${firstLine.content}`
      : firstLine.content;
    const key = firstLine.config?.key;
    const defaultValue = firstLine.config?.default;
    const orderNum = firstLine.config?.order;
    const type = firstLine.config?.type;
    const score = firstLine.config?.score;
    const isResult = type === ITEM_TYPES.result;
    const itemConfig = {
      ...(key == null ? {} : { key }),
      ...(defaultValue == null ? {} : { default: defaultValue }),
      ...(type == null ? {} : { type }),
      ...(score == null ? {} : { score }),
    };
    const isTopic = block.length === 1 && firstLine.content.startsWith(K_DELIMS.topic);
    if (!isTopic && !isResult && ordered()) {
      taskIndex++;
    }
    const taskOrder =
      orderNum ??
      (!isResult && ordered()
        ? deckConfig.mode === DECK_MODES.game && taskIndex === 1
          ? -1
          : taskIndex
        : undefined);
    const orderObject = taskOrder == null ? {} : { order: taskOrder };

    if (block.length === 1) {
      // Topic or simple item.
      if (isTopic) {
        topic = firstLine.content.slice(1).trim();
        topicIndex++;
        taskIndex = 0;
        topicOrder = orderNum ?? (ordered() ? topicIndex : undefined);
      } else {
        items.push({
          topic,
          ...(topicOrder == null ? {} : { topicOrder }),
          ...itemConfig,
          task,
          solution: '',
          ...orderObject,
        });
      }
    } else if (block.length === 2) {
      // Simple flashcard.
      items.push({
        topic,
        ...(topicOrder == null ? {} : { topicOrder }),
        ...itemConfig,
        task,
        solution: block[1],
        ...orderObject,
      });
    } else if (block.length >= 3) {
      // Multiple-choice question.
      const responses: ResponseData[] = block.slice(1).map((line, index) => {
        const responseLine = extractResponseConfig(line);
        const configuredValue = responseLine.config?.value;
        const link = responseLine.config?.link;
        return {
          text: responseLine.content,
          value: configuredValue == null ? (link ? 5 : index ? 1 : 5) : Math.min(5, Math.max(1, configuredValue)),
          order: responseLine.config?.order ?? 0,
          ...(link == null ? {} : { link }),
        };
      });
      items.push({
        topic,
        ...(topicOrder == null ? {} : { topicOrder }),
        ...itemConfig,
        task,
        responses,
        ...orderObject,
      });
    }
  });

  return [deckConfig, ...orderDeckItems(deckConfig, items)];
};
