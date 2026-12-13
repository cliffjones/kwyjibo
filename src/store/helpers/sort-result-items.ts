import type { TaskItem } from '../../types';

export const sortResultItems = (items: TaskItem[]): TaskItem[] =>
  items
    .map((item) => ({ item, random: Math.random() }))
    .sort((left, right) => (right.item.score ?? 0) - (left.item.score ?? 0) || left.random - right.random)
    .map(({ item }) => item);
