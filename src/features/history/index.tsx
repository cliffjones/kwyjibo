import { Chart, Legend, LineController, LineElement, LinearScale, PointElement, Tooltip } from 'chart.js';
import type { ReactNode } from 'react';
import { Line } from 'react-chartjs-2';
import { useSelector } from 'react-redux';
import { getField } from '../../helpers/get-field';
import type { RootState } from '../../store';
import { selectActivityHistory } from '../../store/selectors/select-activity-history';
import { DARK_MODE, LIGHT_MODE } from '../../style/constants';
import { Card } from '../../ui/card';
import { CHART_HEIGHT, CHART_HEIGHT_INCREMENT, GRID_ALPHA, MAX_TIME_LABELS } from './constants';
import { formatDay } from './helpers/format-day';
import { formatTime } from './helpers/format-time';
import { getActivityGraphData } from './helpers/get-activity-graph-data';
import { getGraphData } from './helpers/get-graph-data';
import { tooltipLabelFromContext } from './helpers/tooltip-label-from-context';
import './style.scss';
import type { GraphOptions } from './types';

Chart.register(LineController, LinearScale, PointElement, LineElement, Tooltip, Legend);

export const History = ({
  activity = false,
  showEmpty = false,
  rightToolbar,
}: { activity?: boolean; showEmpty?: boolean; rightToolbar?: ReactNode } = {}) => {
  const deckConfig = useSelector((state: RootState) => state.kwyjibo.deckConfig);
  const history = useSelector((state: RootState) => state.kwyjibo.history);
  const lightMode = useSelector((state: RootState) => state.lightMode);
  const activityHistory = useSelector(selectActivityHistory);
  const chartHistory = activity ? activityHistory : history;

  if (!chartHistory.length && !showEmpty) {
    return null;
  }

  const textColor = lightMode ? LIGHT_MODE.pencil : DARK_MODE.pencil;
  const lineColor = lightMode ? LIGHT_MODE.ink : DARK_MODE.ink;

  const data = activity
    ? getActivityGraphData(chartHistory, lineColor, getField(deckConfig, 'actionsLabel'))
    : getGraphData(chartHistory, lineColor);
  const xValues = data.datasets.flatMap(({ data: points }) => points.map(({ x }) => x));
  const firstX = xValues.length ? Math.min(...xValues) : undefined;
  const lastX = xValues.length ? Math.max(...xValues) : undefined;
  const xIsSolitary = firstX != null && firstX === lastX;
  const minX = xIsSolitary ? firstX - 1 : firstX;
  const maxX = xIsSolitary ? lastX + 1 : lastX;

  const options: GraphOptions = {
    animation: false,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: {
          color: textColor,
          generateLabels: (chart) => {
            const items = Chart.defaults.plugins.legend.labels.generateLabels(chart);
            items.forEach((item) => {
              item.lineWidth = 0;
            });
            return items;
          },
        },
      },
      tooltip: {
        callbacks: {
          title: (items) => (activity ? formatDay(items[0]?.parsed.x) : formatTime(items[0]?.parsed.x)),
          label: tooltipLabelFromContext,
        },
      },
    },
    scales: {
      x: {
        type: 'linear',
        min: minX,
        max: maxX,
        bounds: 'data',
        ticks: {
          color: textColor,
          maxTicksLimit: MAX_TIME_LABELS,
          callback: (value) => (activity ? formatDay(value, true) : formatTime(value, true)),
        },
        ...(activity && xIsSolitary
          ? {
              afterBuildTicks: (axis) => {
                axis.ticks = [{ value: firstX }];
              },
            }
          : {}),
        grid: { color: `${textColor}${GRID_ALPHA}` },
      },
      y: {
        ...(activity ? { beginAtZero: true } : {}),
        ticks: { color: textColor, ...(activity ? { precision: 0 } : {}) },
        grid: { color: `${textColor}${GRID_ALPHA}` },
      },
    },
  };

  // Count the distinct topic labels shown in the chart legend.
  const legendSize = new Set(data.datasets.map((dataset) => dataset.label)).size;

  return (
    <Card heading={getField(deckConfig, 'historyHeading')} rightToolbar={rightToolbar}>
      {chartHistory.length ? (
        <div
          className="history-chart"
          style={{ height: CHART_HEIGHT + CHART_HEIGHT_INCREMENT * legendSize }}
          role="img"
          aria-label={getField(deckConfig, 'historyHeading')}
        >
          <Line data={data} options={options} />
        </div>
      ) : null}
    </Card>
  );
};
