import { render, screen } from '@testing-library/react';
import { Link } from './index';

describe('Link', () => {
  it('adds external link behavior and merges class names', () => {
    render(
      <Link href="https://example.com" variant="cta" title="Example">
        Visit
      </Link>,
    );

    const link = screen.getByRole('link', { name: 'Example' });
    expect(link).toHaveAttribute('href', 'https://example.com');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('title', 'Example');
    expect(link).toHaveClass('link', 'link--cta');
  });

  it('keeps internal links as regular anchors', () => {
    render(<Link href="/docs">Docs</Link>);

    const link = screen.getByRole('link', { name: 'Docs' });
    expect(link).toHaveAttribute('href', '/docs');
    expect(link).not.toHaveAttribute('target');
  });

  it('does not add an undefined variant to external links without a variant', () => {
    render(<Link href="https://example.com">Example</Link>);

    expect(screen.getByRole('link', { name: 'Example' })).toHaveClass('link', 'link--external');
    expect(screen.getByRole('link', { name: 'Example' })).not.toHaveClass('link--undefined');
  });

  it('allows an explicit accessible name to override the title', () => {
    render(
      <Link href="/settings" title="Settings" aria-label="Open settings">
        Preferences
      </Link>,
    );

    expect(screen.getByRole('link', { name: 'Open settings' })).toBeInTheDocument();
  });
});
