import { render, screen } from '@testing-library/react';
import { Image } from './index';

describe('Image', () => {
  it('renders an img tag with the image class and forwarded props', () => {
    render(<Image src="/logo.png" alt="Kwyjibo logo" variant="brand" data-testid="logo" />);

    const image = screen.getByTestId('logo');
    expect(image).toHaveAttribute('src', '/logo.png');
    expect(image).toHaveAttribute('alt', 'Kwyjibo logo');
    expect(image).toHaveClass('image', 'image--brand');
  });

  it('uses the title as its accessible name unless overridden', () => {
    const { rerender } = render(<Image src="/logo.png" alt="Logo" title="Kwyjibo logo" />);

    expect(screen.getByRole('img', { name: 'Kwyjibo logo' })).toBeInTheDocument();

    rerender(<Image src="/logo.png" alt="Logo" title="Kwyjibo logo" aria-label="Application logo" />);

    expect(screen.getByRole('img', { name: 'Application logo' })).toBeInTheDocument();
  });
});
