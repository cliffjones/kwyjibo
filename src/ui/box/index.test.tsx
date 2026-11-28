import { render, screen } from '@testing-library/react';
import { Box } from './index';

describe('Box', () => {
  it('renders a div by default and a span for the inline variant', () => {
    const { rerender } = render(
      <Box variant="icon no-face" className="custom">
        Content
      </Box>,
    );

    expect(screen.getByText('Content').tagName).toBe('DIV');
    expect(screen.getByText('Content')).toHaveClass('box', 'box--icon', 'box--no-face', 'custom');

    rerender(<Box variant="inline icon">Icon</Box>);

    expect(screen.getByText('Icon').tagName).toBe('SPAN');
    expect(screen.getByText('Icon')).toHaveClass('box', 'box--inline', 'box--icon');
  });

  it('uses the title as its accessible name unless overridden', () => {
    const { rerender } = render(<Box role="img" title="Status" />);

    expect(screen.getByRole('img', { name: 'Status' })).toBeInTheDocument();

    rerender(<Box role="img" title="Status" aria-label="Current status" />);

    expect(screen.getByRole('img', { name: 'Current status' })).toBeInTheDocument();
  });
});
