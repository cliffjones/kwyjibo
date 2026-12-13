import { ITEM_TYPES } from '../../helpers/constants';
import type { TaskItem } from '../../types';
import { isPlainObject } from '../../utils/is-plain-object';

export const isTaskItem = (value: unknown): value is TaskItem => {
  if (!isPlainObject(value)) {
    return false;
  }

  if (typeof value.id !== 'number') {
    return false;
  }

  if (typeof value.type !== 'string') {
    return false;
  }

  if (typeof value.topic !== 'string') {
    return false;
  }

  if (value.key != null && typeof value.key !== 'string') {
    return false;
  }

  if (value.topicOrder != null && typeof value.topicOrder !== 'number') {
    return false;
  }

  if (!value.task || typeof value.task !== 'string') {
    return false;
  }

  if (value.type === ITEM_TYPES.flash && (!value.solution || typeof value.solution !== 'string')) {
    return false;
  }

  if (value.default != null && typeof value.default !== 'string') {
    return false;
  }

  if (
    value.score != null &&
    (typeof value.score !== 'number' || !Number.isFinite(value.score) || value.score < 0 || value.score > 100)
  ) {
    return false;
  }

  if (typeof value.rating !== 'number' || value.rating < 0 || value.rating > 5) {
    return false;
  }

  return true;
};
