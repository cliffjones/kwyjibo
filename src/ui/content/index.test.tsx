import { render, screen } from '@testing-library/react';
import { Content } from './index';

describe('Content', () => {
  it('renders multiple formatted sections without duplicate React keys', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    try {
      render(<Content text="Intro `one`   # Section  Text `two`   # Another  Text `three`" />);

      expect(screen.getByRole('heading', { level: 3, name: 'Section' })).toBeVisible();
      expect(consoleError).not.toHaveBeenCalled();
    } finally {
      consoleError.mockRestore();
    }
  });

  it('renders headings with inline formatting and preserves gaps around lists', () => {
    const { container } = render(<Content text="  # *Title*  Intro   # Next   - First  - Second   # End  Done" />);
    const headings = screen.getAllByRole('heading', { level: 3 });
    const list = screen.getByRole('list');
    const gaps = container.querySelectorAll('.content-gap');

    expect(headings.map((heading) => heading.textContent)).toEqual(['Title', 'Next', 'End']);
    expect(headings[0]).toHaveClass('content-heading');
    expect(headings[0].querySelector('em')).toHaveTextContent('Title');
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(gaps).toHaveLength(3);
    expect(gaps[1].nextElementSibling).toBe(list);
    expect(list.nextElementSibling).toBe(gaps[2]);
    expect(container.querySelector('br')).toBeNull();
  });

  it('keeps heading-like text inside code and ordinary text', () => {
    const { container } = render(<Content text="Text # Not heading  `example  # code`  #No heading" />);

    expect(screen.queryByRole('heading')).not.toBeInTheDocument();
    expect(container.querySelector('code')).toHaveTextContent('example# code');
  });

  it('renders Markdown-style links and images', () => {
    render(<Content text={'Visit [Kwyjibo](https://example.com "Home") ![A card](images/card.png)'} />);

    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('href', 'https://example.com');
    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('title', 'Home');
    expect(screen.getByRole('img', { name: 'A card' })).toHaveAttribute('src', 'images/card.png');
  });

  it('leaves unsafe or malformed Markdown-style links as text', () => {
    render(<Content text="[unsafe](javascript:alert(1)) [unfinished](https://example.com" />);

    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    expect(screen.getByText('[unsafe](javascript:alert(1)) [unfinished](https://example.com')).toBeInTheDocument();
  });

  it('preserves existing inline formatting alongside links', () => {
    render(<Content text="`code`, *emphatic*, and _strong_ [link](/cards)" />);

    expect(screen.getByText('code').tagName).toBe('CODE');
    expect(screen.getByText('emphatic').tagName).toBe('EM');
    expect(screen.getByText('strong').tagName).toBe('STRONG');
    expect(screen.getByRole('link', { name: 'link' })).toHaveAttribute('href', '/cards');
  });

  it('nests emphasis, highlighting, and literal code in either order', () => {
    const { container } = render(
      <Content text="_Strong *emphasis `a_b*c`* end_ and *emphasis _highlight_ end*" />,
    );

    const strong = container.querySelector('strong');
    const nestedEm = strong?.querySelector('em');
    expect(nestedEm).toHaveTextContent('emphasis a_b*c');
    expect(nestedEm?.querySelector('code')).toHaveTextContent('a_b*c');
    expect(nestedEm?.querySelector('code')?.children).toHaveLength(0);
    expect(container.querySelector('em > strong')).toHaveTextContent('highlight');
  });

  it('handles repeated nested marker types and links within formatted text', () => {
    const { container } = render(<Content text="_Outer *middle _inner_* [guide](/my_deck)_" />);

    expect(container.querySelector('strong > em > strong')).toHaveTextContent('inner');
    expect(container.querySelector('strong')).toContainElement(screen.getByRole('link', { name: 'guide' }));
    expect(screen.getByRole('link', { name: 'guide' })).toHaveAttribute('href', '/my_deck');
  });

  it('keeps formatting markers literal within code spans', () => {
    const { container } = render(<Content text="`*not emphasis* _not highlighted_ [not a link](/cards)`" />);

    expect(container.querySelector('code')).toHaveTextContent('*not emphasis* _not highlighted_ [not a link](/cards)');
    expect(container.querySelector('code em, code strong, code a')).toBeNull();
  });

  it('keeps crossing or unmatched delimiters as text', () => {
    const { container } = render(<Content text="_cross *nested_ end*" />);

    expect(container.textContent).toBe('_cross *nested_ end*');
    expect(container.querySelector('em, strong')).toBeNull();
  });

  it('renders nested formatting in headings and list items', () => {
    const { container } = render(<Content text="# _Heading `code`_  - *Item _highlight_*" />);

    expect(screen.getByRole('heading', { level: 3 }).querySelector('strong > code')).toHaveTextContent('code');
    expect(container.querySelector('li em > strong')).toHaveTextContent('highlight');
  });

  it('renders links in every list item', () => {
    render(<Content text={'- First [link](/first)\n- Second [link](/second)'} />);

    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(screen.getByRole('list')).toContainElement(screen.getAllByRole('link')[0]);
    expect(screen.getAllByRole('link').map((link) => link.getAttribute('href'))).toEqual(['/first', '/second']);
  });

  it('renders same-line list items as separate list items without line breaks', () => {
    render(<Content text="Examples:  - First [link](/first)  - Second [link](/second)" />);

    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(screen.getAllByRole('link').map((link) => link.getAttribute('href'))).toEqual(['/first', '/second']);
    expect(screen.getAllByRole('listitem').map((item) => item.querySelector('br'))).toEqual([null, null]);
  });

  it('renders triple-space gaps before and between lists', () => {
    const { container } = render(<Content text="Examples:   - First  - Second   - Third   After" />);
    const lists = screen.getAllByRole('list');
    const gaps = container.querySelectorAll('.content-gap');

    expect(lists.map((list) => list.querySelectorAll('li').length)).toEqual([2, 1]);
    expect(gaps).toHaveLength(3);
    expect(gaps[0].nextElementSibling).toBe(lists[0]);
    expect(lists[0].nextElementSibling).toBe(gaps[1]);
    expect(gaps[1].nextElementSibling).toBe(lists[1]);
    expect(lists[1].nextElementSibling).toBe(gaps[2]);
    gaps.forEach((gap) => expect(gap).toBeEmptyDOMElement());
  });

  it('renders an image inside a link', () => {
    render(<Content text="[![Kwyjibo](logo.png)](https://example.com)" />);

    const link = screen.getByRole('link', { name: 'Kwyjibo' });
    expect(link).toHaveAttribute('href', 'https://example.com');
    expect(link).toContainElement(screen.getByRole('img', { name: 'Kwyjibo' }));
    expect(screen.getByRole('img', { name: 'Kwyjibo' })).toHaveAttribute('src', 'logo.png');
  });

  it('applies line-config variant classes and preserves spacing', () => {
    const { container } = render(<Content text="{start} First  Second" />);

    expect(container.firstElementChild).toHaveClass('content', 'content--start');
    expect(container.querySelector('br')).not.toBeNull();
    expect(container.textContent).toContain('First');
    expect(container.textContent).toContain('Second');
  });

  it('lets start-aligned content inherit right-to-left page direction', () => {
    const originalDirection = document.documentElement.dir;
    document.documentElement.dir = 'rtl';

    try {
      const { container } = render(<Content text="{start} טקסט לדוגמה" />);
      expect(container.firstElementChild).toHaveClass('content--start');
      expect(container.firstElementChild).not.toHaveAttribute('dir');
    } finally {
      document.documentElement.dir = originalDirection;
    }
  });

  it('renders inline code and emphasis within list items', () => {
    render(<Content text="- *emphasis* and `code`" />);

    expect(screen.getAllByRole('listitem')).toHaveLength(1);
    expect(screen.getByText('emphasis').tagName).toBe('EM');
    expect(screen.getByText('code').tagName).toBe('CODE');
  });
});
