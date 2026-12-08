import { useDispatch, useSelector } from 'react-redux';
import { getField } from '../../helpers/get-field';
import type { AppDispatch, RootState } from '../../store';
import { setMosaicColor } from '../../store/actions';
import { selectStreakLength } from '../../store/selectors/select-streak-length';
import { Button } from '../../ui/button';
import { Icon } from '../../ui/icon';
import { MAX_MOSAIC_COLOR_OPTIONS, MIN_MOSAIC_COLOR_OPTIONS, MOSAIC_ERASER_COLOR } from './constants';

export const MosaicOptions = () => {
  const dispatch = useDispatch<AppDispatch>();
  const deckConfig = useSelector((state: RootState) => state.kwyjibo.deckConfig);
  const streakLength = useSelector(selectStreakLength);
  const colorOptions = useSelector((state: RootState) => state.mosaic.colorOptions);
  const currentColor = useSelector((state: RootState) => state.mosaic.currentColor);
  const prompt = getField(deckConfig, 'mosaicOptionsPrompt');
  const optionCount = Math.max(MIN_MOSAIC_COLOR_OPTIONS, Math.min(streakLength, MAX_MOSAIC_COLOR_OPTIONS));

  return (
    <div className="mosaic-options" role="group" aria-label={prompt}>
      <span aria-hidden="true">{prompt}</span>
      {colorOptions.slice(0, optionCount).map((color, index) => (
        <Button
          aria-pressed={color === currentColor}
          key={`${index} ${color}`}
          onClick={() => dispatch(setMosaicColor(color))}
          style={{ background: color, color }}
          title={color}
          variant={color === currentColor ? 'selected' : undefined}
        >
          {color}
        </Button>
      ))}
      <Button
        aria-pressed={currentColor === MOSAIC_ERASER_COLOR}
        onClick={() => dispatch(setMosaicColor(MOSAIC_ERASER_COLOR))}
        title={getField(deckConfig, 'eraserMessage')}
        variant={currentColor === MOSAIC_ERASER_COLOR ? 'eraser selected' : 'eraser'}
      >
        <Icon name="x" />
      </Button>
    </div>
  );
};
