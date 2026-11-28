import { fireEvent, render, screen } from '@testing-library/react';
import { Input } from './index';

describe('Input', () => {
  it('renders and forwards changes from a labeled text input', () => {
    const onChange = vi.fn();
    render(<Input label="Answer" value="initial" onChange={onChange} />);

    const input = screen.getByRole('textbox', { name: 'Answer' });
    expect(input.tagName).toBe('INPUT');
    expect(input).toHaveValue('initial');
    fireEvent.change(input, { target: { value: 'updated' } });
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('renders and forwards changes from a labeled text area', () => {
    const onChange = vi.fn();
    render(<Input variant="long" label="Custom data" value="initial" onChange={onChange} />);

    const input = screen.getByRole('textbox', { name: 'Custom data' });
    expect(input).toHaveValue('initial');
    fireEvent.change(input, { target: { value: 'updated' } });
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('uses the title as its accessible name unless overridden', () => {
    const { rerender } = render(<Input label="Answer" title="Your answer" />);

    expect(screen.getByRole('textbox', { name: 'Your answer' })).toBeInTheDocument();

    rerender(<Input label="Answer" title="Your answer" aria-label="Enter your answer" />);

    expect(screen.getByRole('textbox', { name: 'Enter your answer' })).toBeInTheDocument();
  });
});
