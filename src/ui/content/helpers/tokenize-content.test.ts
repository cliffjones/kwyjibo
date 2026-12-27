import { tokenizeContent } from './tokenize-content';

describe('tokenizeContent', () => {
  it('recognizes headings at the start and after space-separated lines', () => {
    expect(tokenizeContent('# First  Text   # *Second*  More    # Third')).toEqual([
      { type: 'heading', level: 3, text: 'First' },
      { type: 'text', text: 'Text' },
      { type: 'text', text: '   ' },
      { type: 'heading', level: 3, text: '*Second*' },
      { type: 'text', text: 'More' },
      { type: 'heading', level: 3, text: 'Third' },
    ]);
  });

  it('recognizes secondary headings separately from primary headings', () => {
    expect(tokenizeContent('## First  Text   # Second   ## *Third*')).toEqual([
      { type: 'heading', level: 4, text: 'First' },
      { type: 'text', text: 'Text' },
      { type: 'text', text: '   ' },
      { type: 'heading', level: 3, text: 'Second' },
      { type: 'text', text: '   ' },
      { type: 'heading', level: 4, text: '*Third*' },
    ]);
  });

  it('does not treat extra hash marks or headings without separators as headings', () => {
    expect(tokenizeContent('### Not a heading  Text## Not a heading  ##No heading')).toEqual([
      { type: 'text', text: '### Not a heading  Text## Not a heading  ##No heading' },
    ]);
  });

  it('keeps escaped primary and secondary headings as text', () => {
    expect(tokenizeContent('\\# Primary  \\## Secondary')).toEqual([
      { type: 'text', text: '\\# Primary  \\## Secondary' },
    ]);
  });

  it('does not interpret hashes without a line boundary or within inline markup', () => {
    expect(tokenizeContent('Text # Not a heading  #No heading  `example  # code`')).toEqual([
      { type: 'text', text: 'Text # Not a heading  #No heading  `example  # code`' },
    ]);
  });

  it('keeps block markers inside formatted text containing repeated delimiters', () => {
    expect(tokenizeContent('_Example ___  # Not a heading_  # Heading')).toEqual([
      { type: 'text', text: '_Example ___  # Not a heading_' },
      { type: 'heading', level: 3, text: 'Heading' },
    ]);
  });

  it('does not let escaped delimiters hide subsequent block markers', () => {
    expect(tokenizeContent('\\*Before  - Item  # Heading*')).toEqual([
      { type: 'text', text: '\\*Before' },
      { type: 'list-item', text: 'Item' },
      { type: 'heading', level: 3, text: 'Heading*' },
    ]);
  });

  it('keeps gaps around headings and lists while consuming line breaks', () => {
    expect(tokenizeContent('  # Title   - First  - Second   # End  Done')).toEqual([
      { type: 'heading', level: 3, text: 'Title' },
      { type: 'text', text: '   ' },
      { type: 'list-item', text: 'First' },
      { type: 'list-item', text: 'Second' },
      { type: 'text', text: '   ' },
      { type: 'heading', level: 3, text: 'End' },
      { type: 'text', text: 'Done' },
    ]);
  });

  it('splits list items from surrounding text', () => {
    expect(tokenizeContent('Before\n- First item\n- Second item')).toEqual([
      { type: 'text', text: 'Before' },
      { type: 'list-item', text: 'First item' },
      { type: 'list-item', text: 'Second item' },
    ]);
  });

  it('handles compact single-line list entries', () => {
    expect(tokenizeContent('  - alpha  - beta')).toEqual([
      { type: 'list-item', text: 'alpha' },
      { type: 'list-item', text: 'beta' },
    ]);
  });

  it('preserves triple-space gaps before lists', () => {
    expect(tokenizeContent('Before   - alpha  - beta   - gamma')).toEqual([
      { type: 'text', text: 'Before   ' },
      { type: 'list-item', text: 'alpha' },
      { type: 'list-item', text: 'beta' },
      { type: 'text', text: '   ' },
      { type: 'list-item', text: 'gamma' },
    ]);
  });

  it('preserves a triple-space gap at the start of content', () => {
    expect(tokenizeContent('   - alpha')).toEqual([
      { type: 'text', text: '   ' },
      { type: 'list-item', text: 'alpha' },
    ]);
  });

  it('does not consume list separators longer than three spaces', () => {
    expect(tokenizeContent('Before    - alpha    - beta')).toEqual([
      { type: 'text', text: 'Before    - alpha    - beta' },
    ]);
  });

  it('does not parse hyphen-space sequences within ordinary text as lists', () => {
    expect(tokenizeContent('A rain- and sweat-soaked coat')).toEqual([
      { type: 'text', text: 'A rain- and sweat-soaked coat' },
    ]);
  });

  it('stops a final list item before following paragraph text', () => {
    expect(tokenizeContent('- alpha  - beta  Or if you want to continue')).toEqual([
      { type: 'list-item', text: 'alpha' },
      { type: 'list-item', text: 'beta' },
      { type: 'text', text: '  Or if you want to continue' },
    ]);
  });
});
