import { TaskItem } from '../../../types';

export const getSecondaryContent = (item: TaskItem) =>
  item.solution || item.responses.find(({ value }) => value === 5)?.text || '';
