import type { TooltipItem } from 'chart.js';
import { tooltipLabelFromContext } from './tooltip-label-from-context';

const context = (raw: unknown, label: string | undefined = 'Science') =>
  ({ raw, dataset: { label }, parsed: { x: 0, y: 75 } }) as TooltipItem<'line'>;

describe('tooltipLabelFromContext', () => {
  it('formats string tooltip labels and filters out other values', () => {
    expect(tooltipLabelFromContext(context({ tooltipLabels: ['first response', 42, null, '75%'] }))).toEqual([
      'Science: first response',
      '75%',
    ]);
  });

  it.each([null, 'point', 42, {}, { tooltipLabels: 'not an array' }])(
    'falls back to the parsed percentage when labels are unavailable: %s',
    (raw) => {
      expect(tooltipLabelFromContext(context(raw))).toEqual(['Science: 75%']);
    },
  );

  it('preserves an empty labels array rather than using the percentage', () => {
    expect(tooltipLabelFromContext(context({ tooltipLabels: [null, 42] }))).toEqual([]);
  });

  it('uses an empty dataset label when one is not supplied', () => {
    const item = context({ tooltipLabels: ['answer'] });
    delete item.dataset.label;
    expect(tooltipLabelFromContext(item)).toEqual([': answer']);
  });
});
