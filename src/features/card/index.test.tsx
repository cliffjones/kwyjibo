import { fireEvent, render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { Provider } from 'react-redux';
import type { ConfigData } from '../../processing/types';
import { createAppStore } from '../../store';
import { Card } from './index';

let storeNumber = 0;

const createWrapper = (configData: ConfigData = {}) => {
  const store = createAppStore(`/card-test-${storeNumber++}`, configData);
  return ({ children }: { children: ReactNode }) => <Provider store={store}>{children}</Provider>;
};

describe('Card', () => {
  it('renders card content, topic, heading, and children', () => {
    render(
      <Card topic="Science" content="What is a cell?" heading="Question">
        <button type="button">Answer</button>
      </Card>,
      { wrapper: createWrapper() },
    );

    expect(screen.getByText('Science', { selector: '.card-topic' })).toBeInTheDocument();
    expect(screen.getByText('Question')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Answer' })).toBeInTheDocument();
  });

  it('keeps toolbar layout left-to-right while detecting the topic text direction', () => {
    const previousDirection = document.documentElement.dir;
    document.documentElement.dir = 'rtl';

    render(<Card topic="العلوم" rating={3} />, { wrapper: createWrapper() });

    const topic = screen.getByText('العلوم', { selector: '.card-topic' });
    expect(topic.parentElement).toHaveAttribute('dir', 'ltr');
    expect(topic).toHaveAttribute('dir', 'auto');

    document.documentElement.dir = previousDirection;
  });

  it('renders and invokes the close button in the right toolbar', () => {
    const onClose = vi.fn();
    render(<Card topic="Science" content="Question?" closeHint="Dismiss card" onClose={onClose} />, {
      wrapper: createWrapper(),
    });

    const closeButton = screen.getByRole('button', { name: 'Dismiss card' });
    expect(screen.getByText('Science', { selector: '.card-topic' }).parentElement).toHaveClass('card-toolbar');
    expect(closeButton.parentElement).toHaveClass('card-toolbar', 'card-toolbar--right');
    fireEvent.click(closeButton);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('gives the share button an accessible name', () => {
    const onShare = vi.fn();
    render(<Card shareHint="Copy mosaic link" onShare={onShare} />, { wrapper: createWrapper() });

    fireEvent.click(screen.getByRole('button', { name: 'Copy mosaic link' }));

    expect(onShare).toHaveBeenCalledTimes(1);
  });

  it('gives the rating indicator an accessible name', () => {
    render(<Card rating={3} />, { wrapper: createWrapper() });

    expect(screen.getByRole('img', { name: 'Last rating for this card: 50%' })).toBeInTheDocument();
  });

  it('uses a content gap for exactly three spaces', () => {
    render(<Card content="Line one.   New paragraph." />, { wrapper: createWrapper() });

    const content = screen.getByText('Line one.', { exact: false });
    expect(content.querySelector('.content-gap')).toBeInTheDocument();
    expect(content.querySelector('br')).not.toBeInTheDocument();
    expect(content.textContent).toBe('Line one.New paragraph.');
  });

  it('renders backtick code spans and emphatic spans without changing their contents', () => {
    render(<Card content="Use `x * y`  *carefully*." />, { wrapper: createWrapper() });

    expect(screen.getByText('x * y', { selector: 'code' })).toBeInTheDocument();
    expect(screen.getByText('carefully', { selector: 'em' })).toBeInTheDocument();
    expect(screen.getByText('Use', { exact: false }).querySelector('br')).toBeInTheDocument();
  });

  it('uses content gaps for exactly three spaces inside formatted spans', () => {
    render(<Card content="`first   second` *third   fourth*" />, { wrapper: createWrapper() });

    const code = screen.getByText('first', { exact: false, selector: 'code' });
    const emphasis = screen.getByText('third', { exact: false, selector: 'em' });
    expect(code.querySelector('.content-gap')).toBeInTheDocument();
    expect(code.querySelector('br')).not.toBeInTheDocument();
    expect(code.textContent).toBe('firstsecond');
    expect(emphasis.querySelector('.content-gap')).toBeInTheDocument();
    expect(emphasis.querySelector('br')).not.toBeInTheDocument();
    expect(emphasis.textContent).toBe('thirdfourth');
  });

  it('preserves extra indentation as non-breaking spaces in backtick code spans', () => {
    render(<Card content="`first    second`" />, { wrapper: createWrapper() });

    const code = screen.getByText('first', { exact: false, selector: 'code' });
    expect(code.querySelector('br')).toBeInTheDocument();
    expect(code.textContent).toBe('first\u00a0\u00a0second');
  });

  it('does not retain formatted spans or line breaks when card content changes', () => {
    const { rerender } = render(<Card content="Before  *mirror*  after" />, { wrapper: createWrapper() });

    expect(screen.getByText('mirror', { selector: 'em' })).toBeInTheDocument();

    rerender(<Card content="How should a frontend handle API failures?" />);

    const content = screen.getByText('How should a frontend handle API failures?');
    expect(content.querySelector('em')).not.toBeInTheDocument();
    expect(content.querySelector('br')).not.toBeInTheDocument();
    expect(content.textContent).toBe('How should a frontend handle API failures?');
  });

  it('uses the configured last-rating message', () => {
    render(<Card content="Question?" rating={3} />, {
      wrapper: createWrapper({ lastRatingMessage: 'Your last result:' }),
    });

    expect(screen.getByTitle('Your last result: 50%')).toBeInTheDocument();
  });
});
