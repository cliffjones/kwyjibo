import { render, screen } from '@testing-library/react';
import { createElement } from 'react';
import { renderInlineToken } from './render-inline-token';
import type { InlineToken } from '../types';

describe('renderInlineToken', () => {
  it.each([
    [{ type: 'code', text: 'code' }, 'CODE'],
    [{ type: 'em', text: 'emphasis' }, 'EM'],
    [{ type: 'strong', text: 'strong' }, 'STRONG'],
  ] satisfies [InlineToken, string][])('renders formatted text', (token, tagName) => {
    render(createElement('div', null, renderInlineToken(token, 0)));

    expect(screen.getByText(token.text).tagName).toBe(tagName);
  });

  it('renders images and image links', () => {
    render(
      createElement(
        'div',
        null,
        renderInlineToken({ type: 'image', text: 'Card', url: 'card.png' }, 0),
        renderInlineToken({ type: 'link', text: '', url: '/cards', image: { text: 'Logo', url: 'logo.png' } }, 1),
      ),
    );

    expect(screen.getByRole('img', { name: 'Card' })).toHaveAttribute('src', 'card.png');
    expect(screen.getByRole('link', { name: 'Logo' })).toHaveAttribute('href', '/cards');
    expect(screen.getByRole('img', { name: 'Logo' })).toHaveAttribute('src', 'logo.png');
  });

  it('renders spacing in text links', () => {
    render(createElement('div', null, renderInlineToken({ type: 'link', text: 'First  Second', url: '/cards' }, 0)));

    expect(screen.getByRole('link')).toHaveAttribute('href', '/cards');
    expect(screen.getByRole('link').querySelector('br')).not.toBeNull();
  });

  it('renders formatted children in a text link', () => {
    render(
      createElement(
        'div',
        null,
        renderInlineToken({ type: 'link', text: '_JSON_ syntax and `code`', url: '/docs' }, 0),
      ),
    );

    const link = screen.getByRole('link', { name: 'JSON syntax and code' });
    expect(link.querySelector('strong')).toHaveTextContent('JSON');
    expect(link.querySelector('code')).toHaveTextContent('code');
  });
});
