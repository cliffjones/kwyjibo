import type { TooltipItem } from 'chart.js';
import { formatTooltipLabel } from './format-tooltip-label';

// Generates a set of formatted tooltip label text from chart context.
export const tooltipLabelFromContext = (context: TooltipItem<'line'>) => {
  const rawPoint = context.raw;
  const tooltipLabels =
    typeof rawPoint === 'object' &&
    rawPoint !== null &&
    'tooltipLabels' in rawPoint &&
    Array.isArray(rawPoint.tooltipLabels)
      ? rawPoint.tooltipLabels.filter((label): label is string => typeof label === 'string')
      : undefined;
  return formatTooltipLabel(context.dataset.label ?? '', tooltipLabels ?? [`${context.parsed.y}%`]);
};
