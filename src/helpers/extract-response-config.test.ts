import { extractResponseConfig } from './extract-response-config';

describe('extractResponseConfig', () => {
  it('extracts response order and value', () => {
    expect(extractResponseConfig('{ order: 3, value: 2 } Answer')).toEqual({
      config: { order: 3, value: 2 },
      content: 'Answer',
    });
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
