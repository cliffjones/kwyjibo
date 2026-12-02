import { act, fireEvent, render, screen } from '@testing-library/react';
import { Message } from '.';
import { MESSAGE_DURATION } from './constants';

describe('Message', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders formatted content and closes manually', () => {
    const onClose = vi.fn();
    render(<Message text="Remember `this`." onClose={onClose} />);

    expect(screen.getByRole('status')).toHaveTextContent('Remember this.');
    expect(screen.getByRole('status')).toHaveClass('card', 'card--has-toolbar');
    expect(screen.getByText('this').tagName).toBe('CODE');
    fireEvent.click(screen.getByRole('button', { name: 'Close message' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('applies an alert variant', () => {
    render(<Message text="Alert" variant="alert" onClose={vi.fn()} />);

    expect(screen.getByRole('status')).toHaveClass('message', 'message--alert');
  });

  it('closes after the configured duration', () => {
    vi.useFakeTimers();
    const onClose = vi.fn();
    render(<Message text="Temporary" onClose={onClose} />);

    act(() => vi.advanceTimersByTime(MESSAGE_DURATION));

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('does not restart the timer when the close callback changes', () => {
    vi.useFakeTimers();
    const firstClose = vi.fn();
    const nextClose = vi.fn();
    const { rerender } = render(<Message text="Temporary" onClose={firstClose} />);

    act(() => vi.advanceTimersByTime(MESSAGE_DURATION / 2));
    rerender(<Message text="Temporary" onClose={nextClose} />);
    act(() => vi.advanceTimersByTime(MESSAGE_DURATION / 2));

    expect(firstClose).not.toHaveBeenCalled();
    expect(nextClose).toHaveBeenCalledTimes(1);
  });

  it('pauses auto-close while hovered and resumes with the remaining time', () => {
    vi.useFakeTimers();
    const onClose = vi.fn();
    const { rerender } = render(<Message text="Temporary" onClose={onClose} />);

    act(() => vi.advanceTimersByTime(4_000));
    rerender(<Message text="Temporary" paused onClose={onClose} />);
    act(() => vi.advanceTimersByTime(MESSAGE_DURATION));
    expect(onClose).not.toHaveBeenCalled();

    rerender(<Message text="Temporary" onClose={onClose} />);
    act(() => vi.advanceTimersByTime(MESSAGE_DURATION - 4_000 - 1));
    expect(onClose).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(1));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
