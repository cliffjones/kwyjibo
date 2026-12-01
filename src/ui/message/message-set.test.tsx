import { act, fireEvent, render, screen } from '@testing-library/react';
import { MessageSet } from './message-set';
import { showMessage } from './helpers/show-message';

describe('MessageSet', () => {
  it('adds and removes messages through showMessage', () => {
    render(<MessageSet />);

    act(() => {
      showMessage('First message');
      showMessage('Second message', true);
    });

    const messages = screen.getAllByRole('status');
    expect(messages.map((message) => message.textContent)).toEqual(['First message', 'Second message']);
    expect(messages[1]).toHaveClass('message--alert');

    fireEvent.click(screen.getAllByRole('button', { name: 'Close message' })[0]);

    expect(screen.queryByText('First message')).not.toBeInTheDocument();
    expect(screen.getByText('Second message')).toBeInTheDocument();
  });

  it('does not add empty messages', () => {
    render(<MessageSet />);

    act(() => showMessage(''));

    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('pauses all messages while the message set is hovered or focused', () => {
    vi.useFakeTimers();
    const { container } = render(<MessageSet />);
    act(() => {
      showMessage('First message');
      showMessage('Second message');
    });
    const set = container.querySelector('.message-set')!;

    fireEvent.pointerEnter(set);
    act(() => vi.advanceTimersByTime(10_000));
    expect(screen.getAllByRole('status')).toHaveLength(2);

    fireEvent.pointerLeave(set);
    act(() => screen.getAllByRole('button', { name: 'Close message' })[0].focus());
    act(() => vi.advanceTimersByTime(10_000));
    expect(screen.getAllByRole('status')).toHaveLength(2);

    act(() => screen.getAllByRole('button', { name: 'Close message' })[0].blur());
    act(() => vi.advanceTimersByTime(10_000));
    expect(screen.queryAllByRole('status')).toHaveLength(0);
    vi.useRealTimers();
  });
});
