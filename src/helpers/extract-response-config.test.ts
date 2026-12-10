import { extractResponseConfig } from './extract-response-config';

describe('extractResponseConfig', () => {
  it('extracts response order and value', () => {
    expect(extractResponseConfig('{ order: 3, value: 2 } Answer')).toEqual({
      config: { order: 3, value: 2 },
      content: 'Answer',
    });

  });

  it('extracts response links', () => {
    expect(extractResponseConfig('{link: "next"} Next')).toEqual({
      config: { link: 'next' },
      content: 'Next',
    });
  });

  it('normalizes numeric strings and invalid order strings', () => {
    expect(extractResponseConfig('{order: "2.5"} Answer').config).toEqual({ order: 2.5 });
    expect(extractResponseConfig('{order: "later"} Answer').config).toEqual({ order: 0 });
    expect(extractResponseConfig('{link: 12, value: "score: 4.5", order: "rank -1,234"} Answer').config)
      .toEqual({ link: '12', value: 4.5, order: -1234 });
    expect(extractResponseConfig('{value: "high"} Answer').config).toEqual({ value: 0 });
  });

  it('preserves invalid config as response text', () => {
    expect(extractResponseConfig('{left: true} Answer')).toEqual({
      config: null,
      content: '{left: true} Answer',
    });
  });
});
