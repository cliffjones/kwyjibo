import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { createAppStore } from '../../store';
import { Content } from './index';

describe('Content', () => {
  it('applies variants and sizes fill content from its text', () => {
    const { container } = render(<Content text="abc" variant="fill highlighted" className="custom" id="content" />);
    const content = container.querySelector('#content');

    expect(content).toHaveClass('content', 'content--fill', 'content--highlighted', 'custom');
    expect(content).toHaveStyle({ fontSize: '2.4rem' });
  });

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

  it('renders secondary headings as h4 elements with the secondary class', () => {
    const { container } = render(<Content text="# Primary  Intro  ## *Secondary `code`*   - Item   ## Another  End" />);

    expect(screen.getByRole('heading', { level: 3, name: 'Primary' })).toHaveClass('content-heading');
    const secondary = screen.getAllByRole('heading', { level: 4 });
    expect(secondary.map((heading) => heading.textContent)).toEqual(['Secondary code', 'Another']);
    expect(secondary[0]).toHaveClass('content-heading', 'content-heading--secondary');
    expect(secondary[0].querySelector('em')).toHaveTextContent('Secondary code');
    expect(secondary[0].querySelector('code')).toHaveTextContent('code');
    expect(container.querySelectorAll('h3')).toHaveLength(1);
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

  it('renders inline formatting inside link labels', () => {
    render(<Content text="[_JSON_ syntax and `code`](https://json5.org/)" />);

    const link = screen.getByRole('link', { name: 'JSON syntax and code' });
    expect(link.querySelector('strong')).toHaveTextContent('JSON');
    expect(link.querySelector('code')).toHaveTextContent('code');
  });

  it('supports nested formatting in link labels without affecting surrounding text', () => {
    render(<Content text="Before [_strong *emphasis*_](https://example.com) after" />);

    const link = screen.getByRole('link', { name: 'strong emphasis' });
    expect(link.querySelector('strong em')).toHaveTextContent('emphasis');
    expect(screen.getByText(/Before/)).toBeInTheDocument();
    expect(screen.getByText(/after/)).toBeInTheDocument();
  });

  it('renders YouTube embeds from image syntax as videos', () => {
    render(
      <Content text={'![Example video](https://www.youtube.com/embed/example) ![](https://youtube.com/embed/other)'} />,
    );

    expect(screen.getByTitle('Example video')).toHaveAttribute('src', 'https://www.youtube.com/embed/example');
    expect(screen.getByTitle('Video player')).toHaveAttribute('src', 'https://youtube.com/embed/other');
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('renders YouTube watch URLs as videos', () => {
    render(<Content text="![Watch video](https://www.youtube.com/watch?v=0WsWJTnVg-M)" />);

    expect(screen.getByTitle('Watch video')).toHaveAttribute('src', 'https://www.youtube.com/embed/0WsWJTnVg-M');
  });

  it('renders linked YouTube embeds as a video inside a link', () => {
    render(<Content text="[![Example](https://www.youtube.com/embed/example)](/videos)" />);

    const link = screen.getByRole('link', { name: 'Example' });
    expect(link).toContainElement(screen.getByTitle('Example'));
  });

  it('continues rendering non-YouTube image URLs as images', () => {
    render(<Content text="![Logo](https://example.com/youtube.com/embed/logo.png)" />);

    expect(screen.getByRole('img', { name: 'Logo' })).toBeInTheDocument();
  });

  it('renders SoundCloud player and share links as audio', () => {
    const store = createAppStore('/', {}, []);
    render(
      <Provider store={store}>
        <Content
          text={
            '![Embed](https://w.soundcloud.com/player/?url=https%3A//api.soundcloud.com/tracks/example) ' +
            '![Share](https://www.soundcloud.com/artist/track?si=tracking)'
          }
        />
      </Provider>,
    );

    expect(screen.getAllByTitle(/Embed|Share/)).toHaveLength(2);
    expect(screen.getByTitle('Share')).toHaveAttribute('src', expect.stringContaining('w.soundcloud.com/player/'));
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('does not route SoundCloud short links as audio', () => {
    render(<Content text="![Short](https://on.soundcloud.com/example)" />);

    expect(screen.getByRole('img', { name: 'Short' })).toBeInTheDocument();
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

  it('renders repeated delimiters literally inside and outside formatted text', () => {
    const { container } = render(<Content text="Fill ___ then _choose ___ carefully_ and **leave this**." />);

    expect(container.textContent).toBe('Fill ___ then choose ___ carefully and **leave this**.');
    expect(container.querySelector('strong')).toHaveTextContent('choose ___ carefully');
    expect(container.querySelector('em')).toBeNull();
  });

  it('nests emphasis, highlighting, and literal code in either order', () => {
    const { container } = render(<Content text="_Strong *emphasis `a_b*c`* end_ and *emphasis _highlight_ end*" />);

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

  it('renders escaped delimiters as literal text without formatting them', () => {
    const { container } = render(<Content text={'\\*plain\\* \\_highlight\\_ \\`code\\` \\q \\'} />);

    expect(container.textContent).toBe('*plain* _highlight_ `code` \\q \\');
    expect(container.querySelector('em, strong, code')).toBeNull();
  });

  it('supports escaped delimiters in nested formatting and backticks inside code', () => {
    const { container } = render(<Content text={'*first \\* still _nested \\_ ok_ `a\\`b \\* \\_` end*'} />);

    const emphasis = container.querySelector('em');
    expect(emphasis).toHaveTextContent('first * still nested _ ok a`b \\* \\_ end');
    expect(emphasis?.querySelector('strong')).toHaveTextContent('nested _ ok');
    expect(emphasis?.querySelector('code')).toHaveTextContent('a`b \\* \\_');
  });

  it('handles escaped backslashes before delimiters', () => {
    const { container } = render(<Content text={'\\\\*bold* \\\\\\*literal\\*'} />);

    expect(container.textContent).toBe('\\bold \\*literal*');
    expect(container.querySelector('em')).toHaveTextContent('bold');
    expect(container.querySelectorAll('em')).toHaveLength(1);
  });

  it('preserves literal backslashes in code and closes after an even number of them', () => {
    const { container } = render(<Content text={'`path\\\\` after'} />);

    expect(container.querySelector('code')?.textContent).toBe('path\\\\');
    expect(container.textContent).toBe('path\\\\ after');
  });

  it('displays escaped delimiters in link labels, titles, and image descriptions', () => {
    render(<Content text={'[\\*label\\*](/cards "An \\_example\\_") ![\\`image\\`](image.png)'} />);

    expect(screen.getByRole('link', { name: 'An _example_' })).toHaveTextContent('*label*');
    expect(screen.getByRole('img', { name: '`image`' })).toBeVisible();
  });

  it('keeps escaped markers from swallowing lists and headings', () => {
    render(<Content text={'\\*Before  - Item  # Heading*'} />);

    expect(screen.getByText('*Before')).toBeInTheDocument();
    expect(screen.getByRole('listitem')).toHaveTextContent('Item');
    expect(screen.getByRole('heading', { level: 3, name: 'Heading*' })).toBeVisible();
  });

  it('renders escaped delimiters in headings and list items', () => {
    render(<Content text={'# \\*Heading\\*  - \\_Item\\_'} />);

    expect(screen.getByRole('heading', { level: 3, name: '*Heading*' })).toBeVisible();
    expect(screen.getByRole('listitem')).toHaveTextContent('_Item_');
  });

  it('renders escaped heading and list markers as text at line boundaries', () => {
    const { container } = render(<Content text={'\\# Not a heading  \\- Not a list  # Heading  - Item'} />);

    expect(container.textContent).toContain('# Not a heading');
    expect(container.textContent).toContain('- Not a list');
    expect(screen.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent)).toEqual(['Heading']);
    expect(screen.getAllByRole('listitem').map((item) => item.textContent)).toEqual(['Item']);
  });

  it('renders an escaped opening brace without applying line configuration', () => {
    const { container } = render(<Content text={'\\{left} content'} />);

    expect(container.firstElementChild).not.toHaveClass('content--left');
    expect(container.textContent).toBe('{left} content');
  });

  it('renders escaped link and image markers literally while retaining real links and images', () => {
    const { container } = render(
      <Content text={'\\[label](/literal) \\!\\[image](img.png) [link](/actual) ![image](img.png)'} />,
    );

    expect(container.textContent).toContain('[label](/literal) ![image](img.png)');
    expect(screen.getAllByRole('link')).toHaveLength(1);
    expect(screen.getByRole('link', { name: 'link' })).toHaveAttribute('href', '/actual');
    expect(screen.getAllByRole('img')).toHaveLength(1);
  });

  it('supports escaped markers inside formatting while preserving them literally inside code', () => {
    const { container } = render(<Content text={'*\\# \\[ \\- \\{ \\!* `\\# \\[ \\- \\{ \\!`'} />);

    expect(container.querySelector('em')).toHaveTextContent('# [ - { !');
    expect(container.querySelector('code')).toHaveTextContent('\\# \\[ \\- \\{ \\!');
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
