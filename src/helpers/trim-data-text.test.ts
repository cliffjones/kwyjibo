import { trimDataText } from './trim-data-text';

describe('trimDataText', () => {
  it('preserves a content heading after leading blank lines', () => {
    expect(trimDataText('\r\n  # Heading  ')).toBe('  # Heading');
  });

  it('otherwise trims whitespace as usual', () => {
    expect(trimDataText('  #Topic  ')).toBe('#Topic');
    expect(trimDataText('  Text  ')).toBe('Text');
  });
});
