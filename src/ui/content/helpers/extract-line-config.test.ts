import { extractLineConfig } from './extract-line-config';

describe('extractLineConfig', () => {
  it('returns the original text when there is no leading config', () => {
    expect(extractLineConfig('plain-text')).toEqual({ config: null, content: 'plain-text' });
  });

  it('pulls a leading config from the content text', () => {
    expect(extractLineConfig('{start} warning')).toEqual({ config: { start: true }, content: 'warning' });
    expect(extractLineConfig('{end}summary')).toEqual({ config: { end: true }, content: 'summary' });
  });

  it('preserves indented content headings after a leading config', () => {
    expect(extractLineConfig('{start}  # Heading')).toEqual({
      config: { start: true },
      content: '  # Heading',
    });
    expect(extractLineConfig('{start} # Topic')).toEqual({
      config: { start: true },
      content: '# Topic',
    });
  });

  it('normalizes string order values', () => {
    expect(extractLineConfig('{order: "3.5"} warning').config).toEqual({ order: 3.5 });
    expect(extractLineConfig('{order: "later"} warning').config).toEqual({ order: 0 });
    expect(extractLineConfig('{order: "rank -1,234.5", key: 12, default: 20, left: "false", right: "true"} text'))
      .toEqual({ config: { order: -1234.5, key: '12', default: '20', left: false, right: true }, content: 'text' });
  });
});
