import { showAlert } from '../ui/message/helpers/show-alert';
import { parseJson } from './parse-json';

vi.mock('../ui/message/helpers/show-alert', () => ({
  showAlert: vi.fn(),
}));

describe('parseJson', () => {
  it('parses valid JSON5 content', () => {
    expect(parseJson('{"language":"en","title":"Demo"}')).toEqual({ language: 'en', title: 'Demo' });
  });

  it('allows object keys with no explicit value', () => {
    expect(parseJson('{ start, title: "Demo", active }')).toEqual({
      start: true,
      title: 'Demo',
      active: true,
    });
  });

  it('leaves bare keys inside quoted strings alone', () => {
    expect(parseJson('{ intro: "{start} Hello", start }')).toEqual({
      intro: '{start} Hello',
      start: true,
    });
  });

  it('returns null for empty input and forbidden keys', () => {
    expect(parseJson('')).toBeNull();

    expect(parseJson('{"__proto__":{"evil":true}}')).toEqual({});
    expect(showAlert).toHaveBeenCalledWith('Forbidden key detected.');
  });
});
