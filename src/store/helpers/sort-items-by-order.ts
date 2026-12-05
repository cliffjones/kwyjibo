import type { TaskItem } from '../../types';

export const sortItemsByOrder = (items: TaskItem[]) =>
  [...items].sort((a, b) => {
    if (a.order != null && b.order != null) {
      return a.order - b.order || a.topic.localeCompare(b.topic) || a.task.localeCompare(b.task);
    }
    if (a.order != null) {
      return -1;
    }
    if (b.order != null) {
      return 1;
    }
    return a.topic.localeCompare(b.topic) || a.task.localeCompare(b.task);
  });
