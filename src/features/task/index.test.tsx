import { fireEvent, render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { LANG } from '../../constants';
import { ITEM_TYPES } from '../../helpers/constants';
import { createAppStore } from '../../store';
import type { TaskItem } from '../../types';
import { Task } from './index';

const item: TaskItem = {
  id: 0,
  type: ITEM_TYPES.flash,
  topic: 'العلوم',
  task: 'Question?',
  solution: 'Answer.',
  responses: [],
  rating: 3,
};

describe('Task', () => {
  it.each([
    ['shuffle', true],
    ['list', true],
    ['hunt', true],
    ['quiz', false],
    ['game', false],
    ['book', false],
    ['table', false],
    ['search', false],
  ])('shows the card rating in %s mode only when allowed', (mode, visible) => {
    const store = createAppStore(`/task-${mode}`, { mode });
    const { container } = render(
      <Provider store={store}>
        <Task item={{ ...item, topic: '' }} handleRating={vi.fn()} />
      </Provider>,
    );

    expect(screen.queryByTitle(`${LANG.lastRatingMessage} 50%`) !== null).toBe(visible);
    expect(container.querySelector('.card')?.classList.contains('card--has-toolbar')).toBe(visible);
  });

  it.each([
    ['game', false],
    ['book', true],
    ['list', true],
    ['shuffle', true],
    ['hunt', true],
    ['quiz', true],
  ])('shows the topic on a card in %s mode only when allowed', (mode, visible) => {
    const store = createAppStore(`/topic-${mode}`, { mode });
    const { container } = render(
      <Provider store={store}>
        <Task item={{ ...item, rating: 0 }} handleRating={vi.fn()} />
      </Provider>,
    );

    expect(screen.queryByText(item.topic) !== null).toBe(visible);
    expect(container.querySelector('.card')?.classList.contains('card--has-toolbar')).toBe(visible);
  });

  it('renders the topic and rating, then reveals and rates the answer', () => {
    vi.spyOn(Date, 'now').mockReturnValue(1234);
    const handleRating = vi.fn();
    const store = createAppStore('/task', { lastRatingMessage: 'Previous rating:' });
    const { container } = render(
      <Provider store={store}>
        <Task item={item} handleRating={handleRating} />
      </Provider>,
    );

    const topic = screen.getByText('العلوم');
    expect(topic).toHaveAttribute('dir', 'auto');
    expect(topic.closest('.card-toolbar')).toHaveAttribute('dir', 'ltr');
    expect(screen.getByRole('img', { name: 'Previous rating: 50%' })).toBeInTheDocument();
    expect(container.querySelectorAll('.card')).toHaveLength(1);
    fireEvent.click(screen.getByRole('button', { name: 'Reveal' }));
    expect(screen.getByText('Answer.')).toBeInTheDocument();
    expect(container.querySelectorAll('.card')).toHaveLength(2);
    fireEvent.click(screen.getByRole('button', { name: 'Yes!' }));
    expect(handleRating).toHaveBeenCalledWith(5, 1234, undefined);
    expect(screen.queryByText('Answer.')).not.toBeInTheDocument();
    vi.restoreAllMocks();
  });

  it('keeps reveal state independent across tasks', () => {
    const store = createAppStore('/tasks');
    render(
      <Provider store={store}>
        <Task item={item} handleRating={vi.fn()} />
        <Task item={{ ...item, id: 1, task: 'Another?', solution: 'Another answer.' }} handleRating={vi.fn()} />
      </Provider>,
    );

    fireEvent.click(screen.getAllByRole('button', { name: 'Reveal' })[0]);
    expect(screen.getByText('Answer.')).toBeInTheDocument();
    expect(screen.queryByText('Another answer.')).not.toBeInTheDocument();
  });

  it('does not reserve toolbar space when the task has no topic or rating', () => {
    const store = createAppStore('/plain-task');
    const { container } = render(
      <Provider store={store}>
        <Task item={{ ...item, topic: '', rating: 0 }} handleRating={vi.fn()} />
      </Provider>,
    );

    expect(container.querySelector('.card')).not.toHaveClass('card--has-toolbar');
  });

  it('uses binary completion rating when configured', () => {
    const handleRating = vi.fn();
    const store = createAppStore('/binary-task', { binary: true, binaryRatingLabel: 'Complete' });
    render(
      <Provider store={store}>
        <Task item={{ ...item, type: ITEM_TYPES.simple, solution: '' }} handleRating={handleRating} />
      </Provider>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Complete' }));
    expect(handleRating).toHaveBeenCalledWith(5, expect.any(Number), undefined);
    expect(screen.queryByText('Got it?')).not.toBeInTheDocument();
  });

  it.each(['shuffle', 'list', 'book', 'game'])(
    'reveals the first correct choice before continuing in %s mode',
    (mode) => {
      const handleRating = vi.fn();
      const store = createAppStore('/partial-choice', { mode });
      const { container } = render(
        <Provider store={store}>
          <Task
            item={{
              ...item,
              type: ITEM_TYPES.choice,
              solution: '',
              responses: [
                { text: 'Almost', value: 4, order: 2 },
                { text: 'First correct', value: 5, order: 3 },
                { text: 'Second correct', value: 5, order: 1 },
              ],
            }}
            handleRating={handleRating}
          />
        </Provider>,
      );

      fireEvent.click(screen.getByRole('button', { name: 'Almost' }));

      expect(handleRating).not.toHaveBeenCalled();
      expect(screen.queryByRole('button', { name: 'Almost' })).not.toBeInTheDocument();
      expect(screen.getByText('First correct')).toBeInTheDocument();
      expect(screen.queryByText('Second correct')).not.toBeInTheDocument();
      expect(container.querySelectorAll('.card')).toHaveLength(2);

      fireEvent.click(screen.getByRole('button', { name: LANG.continueButton }));

      expect(handleRating).toHaveBeenCalledWith(4, expect.any(Number), 'Almost');
      expect(screen.getByRole('button', { name: 'Almost' })).toBeInTheDocument();
      expect(container.querySelectorAll('.card')).toHaveLength(1);
    },
  );

  it('rates a correct response immediately', () => {
    const handleRating = vi.fn();
    const store = createAppStore('/correct-choice');
    render(
      <Provider store={store}>
        <Task
          item={{
            ...item,
            type: ITEM_TYPES.choice,
            solution: '',
            responses: [{ text: 'Correct', value: 5, order: 1 }],
          }}
          handleRating={handleRating}
        />
      </Provider>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Correct' }));
    expect(handleRating).toHaveBeenCalledWith(5, expect.any(Number), 'Correct');
    expect(screen.queryByRole('button', { name: LANG.continueButton })).not.toBeInTheDocument();
  });

  it('passes a response link to the rating handler', () => {
    const handleRating = vi.fn();
    const store = createAppStore('/linked-choice');
    render(
      <Provider store={store}>
        <Task
          item={{
            ...item,
            type: ITEM_TYPES.choice,
            solution: '',
            responses: [{ text: 'Next', value: 5, order: 1, link: 'next-key' }],
          }}
          handleRating={handleRating}
        />
      </Provider>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(handleRating).toHaveBeenCalledWith(5, expect.any(Number), 'Next', 'next-key');
  });

  it('keeps immediate partial ratings in quiz mode', () => {
    const handleRating = vi.fn();
    const store = createAppStore('/quiz-choice', { mode: 'quiz' });
    render(
      <Provider store={store}>
        <Task
          item={{
            ...item,
            type: ITEM_TYPES.choice,
            solution: '',
            responses: [
              { text: 'Incorrect', value: 1, order: 1 },
              { text: 'Correct', value: 5, order: 2 },
            ],
          }}
          handleRating={handleRating}
        />
      </Provider>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Incorrect' }));
    expect(handleRating).toHaveBeenCalledWith(1, expect.any(Number), 'Incorrect');
    expect(screen.queryByRole('button', { name: LANG.continueButton })).not.toBeInTheDocument();
  });

  it('shows an input default and restores it after a rating', () => {
    const handleRating = vi.fn();
    const store = createAppStore('/input-default');
    render(
      <Provider store={store}>
        <Task
          item={{
            ...item,
            type: ITEM_TYPES.input,
            solution: 'How many?',
            default: '20',
          }}
          handleRating={handleRating}
        />
      </Provider>,
    );

    const input = screen.getByRole('textbox', { name: 'How many?' });
    expect(input).toHaveValue('20');
    fireEvent.change(input, { target: { value: '12' } });
    fireEvent.click(screen.getByRole('button', { name: 'Yes!' }));
    expect(handleRating).toHaveBeenCalledWith(5, expect.any(Number), '12');
    expect(input).toHaveValue('20');
  });
});
