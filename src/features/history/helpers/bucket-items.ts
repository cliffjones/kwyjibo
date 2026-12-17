import type { HistoryItem } from '../../../types';
import { MAX_TIME_BUCKETS } from '../constants';
import '../style.scss';
import type { Point, TimeBounds } from '../types';
import { averagePoints } from './average-points';
import { itemToPoint } from './item-to-point';

export const bucketItems = (items: HistoryItem[], bounds?: TimeBounds): Point[] => {
  const points = items
    .map(itemToPoint)
    .filter((point): point is Point => point != null)
    .sort((first, second) => first.x - second.x);
  if (!points.length) {
    return [];
  }

  const firstTime = bounds?.firstTime ?? points[0].x;
  const timeRange = (bounds?.lastTime ?? points[points.length - 1].x) - firstTime;

  if (timeRange === 0) {
    return [averagePoints(points)];
  }

  const buckets: Point[][] = Array.from({ length: MAX_TIME_BUCKETS }, () => []);
  points.forEach((point) => {
    const bucketIndex = Math.min(
      Math.floor(((point.x - firstTime) / timeRange) * MAX_TIME_BUCKETS),
      MAX_TIME_BUCKETS - 1,
    );
    buckets[bucketIndex].push(point);
  });

  return buckets.filter((bucket) => bucket.length).map(averagePoints);
};
