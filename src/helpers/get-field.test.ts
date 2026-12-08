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
});
