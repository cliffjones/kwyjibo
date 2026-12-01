import { LANG } from '../constants';
import { getField } from './get-field';

describe('getField', () => {
  it('prefers configured text', () => {
    expect(getField({ startButton: 'Begin' }, 'startButton')).toBe('Begin');
  });

  it('falls back to the default language text for missing or empty config', () => {
    expect(getField({}, 'startButton')).toBe(LANG.startButton);
    expect(getField({ startButton: '' }, 'startButton')).toBe(LANG.startButton);
  });
});
