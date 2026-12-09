import type { DeckConfig, ResponseData, TaskData } from '../types';
import { extractLineConfig } from '../ui/content/helpers/extract-line-config';
import { isPlainObject } from '../utils/is-plain-object';
import { K_DELIMS } from './constants';
import { extractResponseConfig } from './extract-response-config';
import { isDeckConfig } from './is-deck-config';
import { isTaskData } from './is-task-data';
import { normalizeDataText } from './normalize-data-text';
import { orderDeckItems } from './order-deck-items';
import { parseJson } from './parse-json';
import { trimDataText } from './trim-data-text';

// Parses a K-format data string into a configuration object and an array of task objects.
export const parseFileData = (data: string): [DeckConfig, ...TaskData[]] => {
  let newData = trimDataText(data);
  let deckConfig: DeckConfig = {};

  // If the data looks like a JSON array, treat it as such.
  if (newData.startsWith('[')) {
    const parsedData = parseJson(newData);
    if (Array.isArray(parsedData) && parsedData.length) {
      if (isDeckConfig(parsedData[0])) {
        deckConfig = parsedData.shift();
      }
      const taskData = parsedData.map((item) => {
        if (!isPlainObject(item) || !Array.isArray(item.responses)) {
          return item;
        }
        return {
          ...item,
          responses: item.responses.map((response, index) =>
            isPlainObject(response)
              ? {
                  ...response,
                  value: response.value ?? (index ? 1 : 5),
                  order: response.order ?? 0,
                }
              : response,
          ),
        };
      });
      if (taskData.every(isTaskData)) {
        return [deckConfig, ...orderDeckItems(deckConfig, taskData)];
      }
    }
  }

  // If the data starts with a JSON object, parse that separately.
  if (newData.startsWith('{')) {
    const closingPos = /\}(?:[ \t]*)(?=\r?$)/m.exec(newData)?.index ?? -1;
    if (closingPos > 0) {
      const parsedObject = parseJson(newData.slice(0, closingPos + 1));
      if (isDeckConfig(parsedObject)) {
        deckConfig = parsedObject;
        newData = trimDataText(newData.slice(closingPos + 1));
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
    const task = firstLine.content;
    const orderNum = firstLine.config?.order;
    const isTopic = block.length === 1 && firstLine.content.startsWith(K_DELIMS.topic);
    if (!isTopic && deckConfig.ordered === true) {
      taskIndex++;
    }
    const taskOrder = orderNum ?? (deckConfig.ordered === true ? taskIndex : undefined);
    const orderObject = taskOrder == null ? {} : { order: taskOrder };

    if (block.length === 1) {
      // Topic or simple item.
      if (isTopic) {
        topic = firstLine.content.slice(1).trim();
        topicIndex++;
        taskIndex = 0;
        topicOrder = orderNum ?? (deckConfig.ordered === true ? topicIndex : undefined);
      } else {
        items.push({ topic, ...(topicOrder == null ? {} : { topicOrder }), task, solution: '', ...orderObject });
      }
    } else if (block.length === 2) {
      // Simple flashcard.
      items.push({
        topic,
        ...(topicOrder == null ? {} : { topicOrder }),
        task,
        solution: block[1],
        ...orderObject,
      });
    } else if (block.length >= 3) {
      // Multiple-choice question.
      const responses: ResponseData[] = block.slice(1).map((line, index) => {
        const responseLine = extractResponseConfig(line);
        const configuredValue = responseLine.config?.value;
        return {
          text: responseLine.content,
          value: configuredValue == null ? (index ? 1 : 5) : Math.min(5, Math.max(1, configuredValue)),
          order: responseLine.config?.order ?? 0,
        };
      });
      items.push({ topic, ...(topicOrder == null ? {} : { topicOrder }), task, responses, ...orderObject });
    }
  });

  return [deckConfig, ...orderDeckItems(deckConfig, items)];
};
