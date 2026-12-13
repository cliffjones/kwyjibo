import type { HistoryItem } from '../../../types';
import { LINE_ALPHA } from '../constants';
import type { GraphData } from '../types';

export const getActivityGraphData = (history: HistoryItem[], color: string, label: string): GraphData => {
  const countsByDay = new Map<number, number>();
  history.forEach((item) => {
    const date = new Date(item.time);
    if (Number.isNaN(date.getTime())) {
      return;
    }
    const day = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
    countsByDay.set(day, (countsByDay.get(day) ?? 0) + 1);
  });

  return {
    datasets: countsByDay.size
      ? [{
          label,
          data: [...countsByDay]
            .sort(([left], [right]) => left - right)
            .map(([x, y]) => ({ x, y, tooltipLabels: [`${y}`] })),
          borderColor: `${color}${LINE_ALPHA}`,
          backgroundColor: color,
        }]
      : [],
  };
};
