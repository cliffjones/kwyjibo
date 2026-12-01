import { tokenizeContent } from './tokenize-content';

describe('tokenizeContent', () => {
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

  it('continues consuming longer list separators', () => {
    expect(tokenizeContent('Before    - alpha    - beta')).toEqual([
      { type: 'text', text: 'Before' },
      { type: 'list-item', text: 'alpha' },
      { type: 'list-item', text: 'beta' },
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
