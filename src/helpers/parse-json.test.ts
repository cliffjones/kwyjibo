import { showAlert } from '../ui/message/helpers/show-alert';
import { parseJson } from './parse-json';

vi.mock('../ui/message/helpers/show-alert', () => ({
  showAlert: vi.fn(),
}));

describe('parseJson', () => {
  it('parses valid JSON5 content', () => {
    expect(parseJson('{"language":"en","title":"Demo"}')).toEqual({ language: 'en', title: 'Demo' });
  });

  it('treats unquoted values as strings while preserving literals and numbers', () => {
    expect(parseJson(
      '{title: A great deck, mode: game, enabled: true, off: false, empty: null, ' +
      'count: -1.5e2, hex: 0x10, amount: 20 kg, label: true story, url: https://example.com/a}',
    )).toEqual({
      title: 'A great deck', mode: 'game', enabled: true, off: false, empty: null,
      count: -150, hex: 16, amount: '20 kg', label: 'true story', url: 'https://example.com/a',
    });
  });

  it('handles bare strings in arrays and nested objects without confusing them with flags', () => {
    expect(parseJson('[first item, true, {flag, key: word, nested: [two words, 2]}, last]')).toEqual([
      'first item', true, { flag: true, key: 'word', nested: ['two words', 2] }, 'last',
    ]);
  });

  it('preserves quoted content, escaped backslashes, JSON5 comments and flags', () => {
    expect(parseJson(String.raw`{ text: "ends with \\", key: value, flag /* comment */, count: 2 /* units */, π: hello }`))
      .toEqual({ text: 'ends with \\', key: 'value', flag: true, count: 2, π: 'hello' });
    expect(parseJson('{ url: https://example.com/a, text: It\'s great, value: null // comment\n }')).toEqual({
      url: 'https://example.com/a', text: "It's great", value: null,
    });
  });

  it('continues to report malformed input', () => {
    expect(parseJson('{title:}')).toBeNull();
    expect(showAlert).toHaveBeenCalledWith(expect.stringContaining('Unable to parse JSON.'));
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
