import { tokenizeInline } from './tokenize-inline';

describe('tokenizeInline', () => {
  it('turns mixed plain text and markdown into inline tokens', () => {
    expect(tokenizeInline('Hello *world* _strong_ [link](https://example.com) ![img](img.png)')).toEqual([
      { type: 'text', text: 'Hello ' },
      { type: 'em', text: 'world' },
      { type: 'text', text: ' ' },
      { type: 'strong', text: 'strong' },
      { type: 'text', text: ' ' },
      { type: 'link', text: 'link', url: 'https://example.com' },
      { type: 'text', text: ' ' },
      { type: 'image', text: 'img', url: 'img.png' },
    ]);
  });

  it('renders strong tokens from underscores in the content component', () => {
    expect(tokenizeInline('_strong text_')).toEqual([{ type: 'strong', text: 'strong text' }]);
  });

  it('preserves repeated delimiters rather than using part of a run for formatting', () => {
    expect(tokenizeInline('**not markdown**')).toEqual([
      { type: 'text', text: '**not markdown**' },
    ]);
    expect(tokenizeInline('__ ___ ____ ** ```')).toEqual([{ type: 'text', text: '__ ___ ____ ** ```' }]);
  });

  it('keeps repeated delimiters inside spans without closing them', () => {
    expect(tokenizeInline('_Before ___ after_ *one ** two* `a `` b`')).toEqual([
      { type: 'strong', text: 'Before ___ after' },
      { type: 'text', text: ' ' },
      { type: 'em', text: 'one ** two' },
      { type: 'text', text: ' ' },
      { type: 'code', text: 'a `` b' },
    ]);
    expect(tokenizeInline('_Before ___ after')).toEqual([{ type: 'text', text: '_Before ___ after' }]);
    expect(tokenizeInline('\\__formatted_')).toEqual([
      { type: 'text', text: '_' },
      { type: 'strong', text: 'formatted' },
    ]);
  });

  it('treats escaped delimiters and escaped backslashes as text', () => {
    expect(tokenizeInline('\\*word\\* \\\\*emphasis*')).toEqual([
      { type: 'text', text: '*' },
      { type: 'text', text: 'word' },
      { type: 'text', text: '*' },
      { type: 'text', text: ' ' },
      { type: 'text', text: '\\' },
      { type: 'em', text: 'emphasis' },
    ]);
  });
});
