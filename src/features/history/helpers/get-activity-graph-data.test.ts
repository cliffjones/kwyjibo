import { ITEM_TYPES } from '../../../helpers/constants';
import type { HistoryItem } from '../../../types';
import { getActivityGraphData } from './get-activity-graph-data';

const item = (time: number): HistoryItem => ({
  time,
  type: ITEM_TYPES.flash,
  topic: 'Science',
  task: 'Question?',
  rating: 5,
});

describe('getActivityGraphData', () => {
  it('counts all history items by local calendar day', () => {
    const data = getActivityGraphData([
      item(new Date(2025, 3, 10, 8).getTime()),
      item(new Date(2025, 3, 10, 18).getTime()),
      item(new Date(2025, 3, 11, 9).getTime()),
    ], '#4080c0', 'Daily Actions');

    expect(data.datasets[0]).toEqual({
      label: 'Daily Actions',
      data: [
        { x: new Date(2025, 3, 10).getTime(), y: 2, tooltipLabels: ['2'] },
        { x: new Date(2025, 3, 11).getTime(), y: 1, tooltipLabels: ['1'] },
      ],
      borderColor: expect.any(String),
      backgroundColor: '#4080c0',
    });
  });
});
