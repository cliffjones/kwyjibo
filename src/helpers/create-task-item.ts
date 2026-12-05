import type { TaskData, TaskItem } from '../types';
import { isPlainObject } from '../utils/is-plain-object';
import { DEFAULT_ITEM_TYPE, ITEM_TYPES } from './constants';
import { parseJson } from './parse-json';

export const createTaskItem = (item: TaskData, id: number, shuffled = true): TaskItem => {
  const topic = item.topic ?? '';
  let solution = item.solution ?? '';
  let inputConfig: Record<string, unknown> | null = null;
  if (solution.endsWith('}')) {
    const inputPos = solution.lastIndexOf('{');
    if (inputPos != -1) {
      const parsedConfig = parseJson(solution.slice(inputPos));
      if (isPlainObject(parsedConfig)) {
        inputConfig = parsedConfig;
        solution = solution.slice(0, inputPos).trim();
      } else {
        inputConfig = null;
      }
    }
  }
  const defaultValue =
    inputConfig && (typeof inputConfig.default === 'string' || typeof inputConfig.default === 'number')
      ? String(inputConfig.default)
      : undefined;
  const responses = item.responses ?? [];

  // If a type was specified, trust it. Otherwise, infer it from the data.
  let type = item.type ?? '';
  if (!type) {
    type = inputConfig
      ? ITEM_TYPES.input
      : responses.length
        ? ITEM_TYPES.choice
        : solution
          ? ITEM_TYPES.flash
          : DEFAULT_ITEM_TYPE;
  }

  return {
    ...item,
    id,
    topic,
    type,
    solution,
    responses,
    rating: shuffled && item.order != null ? item.order / Number.MAX_SAFE_INTEGER : 0,
    ...(defaultValue === undefined ? {} : { default: defaultValue }),
  };
};
