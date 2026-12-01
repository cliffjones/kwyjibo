import { render, screen } from '@testing-library/react';
import { createElement } from 'react';
import { renderInline } from './render-inline';

describe('renderInline', () => {
  it('renders inline markup alongside plain text and spacing', () => {
    const { container } = render(createElement('div', null, renderInline('Before  *emphasis* [link](/cards)')));

    expect(container.textContent).toBe('Beforeemphasis link');
    expect(container.querySelector('br')).not.toBeNull();
    expect(screen.getByText('emphasis').tagName).toBe('EM');
    expect(screen.getByRole('link', { name: 'link' })).toHaveAttribute('href', '/cards');
  });

  it('keeps malformed markup as text', () => {
    render(createElement('div', null, renderInline('[unfinished](/cards')));

    expect(screen.getByText('[unfinished](/cards')).toBeInTheDocument();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });
});
