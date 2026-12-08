import { extractResponseConfig } from './extract-response-config';

describe('extractResponseConfig', () => {
  it('extracts response order and value', () => {
    expect(extractResponseConfig('{ order: 3, value: 2 } Answer')).toEqual({
      config: { order: 3, value: 2 },
      content: 'Answer',
    });
  });

  it('normalizes numeric strings and invalid order strings', () => {
    expect(extractResponseConfig('{order: "2.5"} Answer').config).toEqual({ order: 2.5 });
    expect(extractResponseConfig('{order: "later"} Answer').config).toEqual({ order: 0 });
  });

  it('preserves invalid config as response text', () => {
    expect(extractResponseConfig('{value: "high"} Answer')).toEqual({
      config: null,
      content: '{value: "high"} Answer',
    });
    expect(extractResponseConfig('{left: true} Answer')).toEqual({
      config: null,
      content: '{left: true} Answer',
    });
  });
});
