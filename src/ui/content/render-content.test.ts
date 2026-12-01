import { render, screen } from '@testing-library/react';
import { createElement } from 'react';
import { renderContent } from './render-content';

describe('renderContent', () => {
  it('groups consecutive list items and renders surrounding text', () => {
    const { container } = render(
      createElement(
        'div',
        null,
        renderContent([
          { type: 'text', text: 'Before   ' },
          { type: 'list-item', text: '*First*' },
          { type: 'list-item', text: '[Second](/second)' },
          { type: 'text', text: '   After' },
        ]),
      ),
    );

    const list = screen.getByRole('list');
    expect(list).toHaveClass('content-list');
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(screen.getAllByRole('listitem')[0]).toHaveClass('content-list-item');
    expect(screen.getByText('First').tagName).toBe('EM');
    expect(screen.getByRole('link', { name: 'Second' })).toHaveAttribute('href', '/second');
    expect(container.querySelectorAll('.content-gap')).toHaveLength(2);
    expect(container.textContent).toBe('BeforeFirstSecondAfter');
  });

  it('starts a new list when text separates list items', () => {
    render(
      createElement(
        'div',
        null,
        renderContent([
          { type: 'list-item', text: 'First' },
          { type: 'text', text: '   ' },
          { type: 'list-item', text: 'Second' },
        ]),
      ),
    );

    expect(screen.getAllByRole('list')).toHaveLength(2);
  });
});
