import { DeckConfig } from '../types';
import { getField } from './get-field';

const SECONDS_IN_DAY = 24 * 60 * 60;
const SECONDS_IN_HOUR = 60 * 60;
const SECONDS_IN_MINUTE = 60;

export const formatDuration = (ms: number, deckConfig: DeckConfig = {}): string => {
  let remainingSeconds = 0;
  if (Number.isFinite(ms) && ms > 0) {
    remainingSeconds = Math.round(ms / 1000);
  }

  const days = Math.floor(remainingSeconds / SECONDS_IN_DAY);
  remainingSeconds %= SECONDS_IN_DAY;

  const hours = Math.floor(remainingSeconds / SECONDS_IN_HOUR);
  remainingSeconds %= SECONDS_IN_HOUR;

  const minutes = Math.floor(remainingSeconds / SECONDS_IN_MINUTE);
  const seconds = remainingSeconds % SECONDS_IN_MINUTE;

  const parts: string[] = [];
  if (days) {
    parts.push(`${days} ${getField(deckConfig, 'days', [days === 1])}`);
  }
  if (hours) {
    parts.push(`${hours} ${getField(deckConfig, 'hours', [hours === 1])}`);
  }
  if (minutes) {
    parts.push(`${minutes} ${getField(deckConfig, 'minutes', [minutes === 1])}`);
  }
  if (seconds || !parts.length) {
    parts.push(`${seconds} ${getField(deckConfig, 'seconds', [seconds === 1])}`);
  }

  return parts.join(', ');
};
