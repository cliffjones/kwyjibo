import { LANG } from '../constants';
import { getField } from './get-field';

describe('getField', () => {
  it('prefers configured text', () => {
    expect(getField({ startButton: 'Begin' }, 'startButton')).toBe('Begin');
  });

  it('falls back only when configured text is missing', () => {
    expect(getField({}, 'startButton')).toBe(LANG.startButton);
    expect(getField({ startButton: '' }, 'startButton')).toBe('');
  });

  it('replaces placeholders and alternations in order', () => {
    expect(
      getField(
        { resultsMessage: '{} {card|cards}: {}%' },
        'resultsMessage',
        [2, false, 50],
      ),
    ).toBe('2 cards: 50%');
  });

  it('supports multiple alternations and numeric replacements', () => {
    expect(
      getField(
        { cardsRemainingMessage: '{} {card is|cards are} {available|unavailable}' },
        'cardsRemainingMessage',
        [1, true, false],
      ),
    ).toBe('1 card is unavailable');
  });
});
