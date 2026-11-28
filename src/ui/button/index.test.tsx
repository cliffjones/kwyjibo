import { fireEvent, render, screen } from '@testing-library/react';
import { Button } from './index';

describe('Button', () => {
  it('renders a button with its standard props and custom class', () => {
    const onClick = vi.fn();
    render(
      <Button variant="primary" onClick={onClick}>
        Save
      </Button>,
    );

    const button = screen.getByRole('button', { name: 'Save' });
    expect(button).toHaveClass('button', 'button--primary');
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('uses the title as its accessible name unless overridden', () => {
    const { rerender } = render(<Button title="Save item" />);

    expect(screen.getByRole('button', { name: 'Save item' })).toBeInTheDocument();

    rerender(<Button title="Save item" aria-label="Save current item" />);

    expect(screen.getByRole('button', { name: 'Save current item' })).toBeInTheDocument();
  });
});
