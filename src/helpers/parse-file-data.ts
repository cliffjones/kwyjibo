import type { ConfigData, ResponseData, TaskData } from '../types';
import { extractLineConfig } from '../ui/content/helpers/extract-line-config';
import { K_DELIMS } from './constants';
import { extractResponseConfig } from './extract-response-config';
import { isConfigData } from './is-config-data';
import { isTaskData } from './is-task-data';
import { normalizeDataText } from './normalize-data-text';
import { parseJson } from './parse-json';
import { trimDataText } from './trim-data-text';
import { isPlainObject } from '../utils/is-plain-object';

// Parses a K-format data string into a configuration object and an array of task objects.
export const parseFileData = (data: string): [ConfigData, ...TaskData[]] => {
  let newData = trimDataText(data);
  let configData: ConfigData = {};

  // If the data looks like a JSON array, treat it as such.
  if (newData.startsWith('[')) {
    const parsedData = parseJson(newData);
    if (Array.isArray(parsedData) && parsedData.length) {
      if (isConfigData(parsedData[0])) {
        configData = parsedData.shift();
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
        return [configData, ...taskData];
      }
    }
  }

  // If the data starts with a JSON object, parse that separately.
  if (newData.startsWith('{')) {
    const closingPos = /\}(?:[ \t]*)(?=\r?$)/m.exec(newData)?.index ?? -1;
    if (closingPos > 0) {
      const parsedObject = parseJson(newData.slice(0, closingPos + 1));
      if (isConfigData(parsedObject)) {
        configData = parsedObject;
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
  blocks.forEach((block) => {
    const firstLine = extractLineConfig(block[0]);
    const task = firstLine.content;
    const orderNum = firstLine.config?.order;
    const orderObject = orderNum == null ? {} : { order: orderNum };

    if (block.length === 1) {
      // Topic or simple item.
      if (block[0].startsWith(K_DELIMS.topic)) {
        topic = block[0].slice(1).trim();
      } else {
        items.push({ topic, task, solution: '', ...orderObject });
      }
    } else if (block.length === 2) {
      // Simple flashcard.
      items.push({ topic, task, solution: block[1], ...orderObject });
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
      items.push({ topic, task, responses, ...orderObject });
    }
  });

  return [configData, ...items];
};
