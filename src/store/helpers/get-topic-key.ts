import type { TaskData, TaskItem } from '../../types';

export const getTopicLabel = ({ topic, task }: TaskData | TaskItem) => topic || task;

export const getTopicKey = (item: TaskData | TaskItem) => {
  const label = getTopicLabel(item);
  return item.topicOrder == null ? label : `${label} (${item.topicOrder})`;
};

export const getTopicKeys = (items: readonly TaskItem[]) => [...new Set(items.map(getTopicKey))];

export const getTopicOrder = (item: TaskData | TaskItem) => (item.topic ? item.topicOrder ?? 0 : item.order ?? 0);
