import type { TaskItem } from '../../types';
import { getTopicKey, getTopicLabel, getTopicOrder } from './get-topic-key';

const compareOrders = (a: number | undefined, b: number | undefined) => {
  return (a ?? 0) - (b ?? 0);
};

export const sortItemsByOrder = (items: TaskItem[]) => {
  return [...items].sort((a, b) => {
    const topicA = getTopicLabel(a);
    const topicB = getTopicLabel(b);
    const topicDifference =
      getTopicOrder(a) - getTopicOrder(b) ||
      topicA.localeCompare(topicB) ||
      getTopicKey(a).localeCompare(getTopicKey(b));

    return topicDifference || compareOrders(a.order, b.order) || a.task.localeCompare(b.task);
  });
};
