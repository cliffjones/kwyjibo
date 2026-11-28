import { fireEvent, render, screen } from '@testing-library/react';
import { Option } from './index';

describe('Option', () => {
  it('renders a labeled checkbox and forwards changes', () => {
    const onChange = vi.fn();
    render(<Option label="Science" checked={false} onChange={onChange} />);

    const option = screen.getByRole('checkbox', { name: 'Science' });
    fireEvent.click(option);
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('uses the title as its accessible name unless overridden', () => {
    const { rerender } = render(<Option label="Science" title="Include science" />);

    expect(screen.getByRole('checkbox', { name: 'Include science' })).toBeInTheDocument();

    rerender(<Option label="Science" title="Include science" aria-label="Study science" />);

    expect(screen.getByRole('checkbox', { name: 'Study science' })).toBeInTheDocument();
  });
});
