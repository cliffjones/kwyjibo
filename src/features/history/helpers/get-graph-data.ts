import type { HistoryItem } from '../../../types';
import { bucketItems } from './bucket-items';
import { LINE_ALPHA } from '../constants';
import { itemToPoint } from './item-to-point';
import { shiftColor } from './shift-color';
import '../style.scss';
import type { GraphData } from '../types';

export const getGraphData = (history: HistoryItem[], color: string): GraphData => {
  const chartPoints = history
    .map(itemToPoint)
    .filter((point): point is NonNullable<typeof point> => point != null)
    .sort((first, second) => first.x - second.x);
  const timeBounds = chartPoints.length
    ? { firstTime: chartPoints[0].x, lastTime: chartPoints[chartPoints.length - 1].x }
    : undefined;

  // Divide up the history items by topic label.
  const itemsByLabel: Record<string, HistoryItem[]> = {};
  history.forEach((item) => {
    const label = item.topic || item.task;
    if (!itemsByLabel[label]) {
      itemsByLabel[label] = [];
    }
    itemsByLabel[label].push(item);
  });

  // Generate a line graph for each topic label.
  const datasets: GraphData['datasets'] = [];
  let newColor = color;
  Object.entries(itemsByLabel).forEach(([label, items]) => {
    datasets.push({
      label,
      data: bucketItems(items, timeBounds),
      borderColor: `${newColor}${LINE_ALPHA}`,
      backgroundColor: newColor,
    });
    newColor = shiftColor(newColor);
  });

  return { datasets };
};
