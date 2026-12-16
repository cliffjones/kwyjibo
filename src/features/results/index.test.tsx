import { fireEvent, render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { CHARS_PER_PAGE } from '../../constants';
import { createAppStore } from '../../store';
import { respond } from '../../store/actions';
import { Results } from './index';

describe('Results', () => {
  it('renders the summary and reset action from app state', () => {
    const handleReset = vi.fn();
    const store = createAppStore('/results', { binary: true, binaryResultsMessage: 'Finished {} {card|cards} in {}.' });
    render(
      <Provider store={store}>
        <Results endTime={0} handleReset={handleReset} />
      </Provider>,
    );

    expect(screen.getByText('No cards selected.')).toBeVisible();
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(handleReset).toHaveBeenCalledOnce();
  });

  it('shows the highest-scoring result card within the session accuracy', () => {
    const item = {
      id: 0,
      type: 'simple',
      topic: '',
      task: 'Question',
      solution: '',
      responses: [],
      rating: 0,
    };
    const result = {
      ...item,
      id: 1,
      type: 'result',
      task: 'Needs work',
      score: 80,
    };
    const lowerResult = {
      ...item,
      id: 2,
      type: 'result',
      task: 'Pretty good',
      score: 75,
    };
    const store = createAppStore('/results', {}, [result, item, lowerResult]);
    store.dispatch(respond({ rating: 4 }));
    render(
      <Provider store={store}>
        <Results endTime={0} handleReset={vi.fn()} />
      </Provider>,
    );

    expect(screen.getByText('Pretty good')).toBeVisible();
    expect(screen.queryByText(/accuracy/)).not.toBeInTheDocument();
    expect(screen.queryByText(/cards/)).not.toBeInTheDocument();
  });

  it('prefers a result whose key matches the most-used response link', () => {
    const item = {
      id: 0,
      type: 'choice',
      topic: '',
      task: 'Choose',
      solution: '',
      responses: [],
      rating: 0,
    };
    const scoreResult = { ...item, id: 1, type: 'result', task: 'Score result', score: 0 };
    const linkedResult = { ...item, id: 2, type: 'result', task: 'Linked result', key: 'ending' };
    const store = createAppStore('/linked-results', {}, [item, scoreResult, linkedResult]);
    store.dispatch(respond({ rating: 5, link: 'ending' }));

    render(
      <Provider store={store}>
        <Results endTime={0} handleReset={vi.fn()} />
      </Provider>,
    );

    expect(screen.getByText('Linked result')).toBeVisible();
    expect(screen.queryByText('Score result')).not.toBeInTheDocument();
  });

  it('falls back to score selection when the most-used link has no result match', () => {
    const item = {
      id: 0,
      type: 'choice',
      topic: '',
      task: 'Choose',
      solution: '',
      responses: [],
      rating: 0,
    };
    const scoreResult = { ...item, id: 1, type: 'result', task: 'Score result', score: 0 };
    const store = createAppStore('/missing-linked-results', {}, [item, scoreResult]);
    store.dispatch(respond({ rating: 5, link: 'missing' }));

    render(
      <Provider store={store}>
        <Results endTime={0} handleReset={vi.fn()} />
      </Provider>,
    );

    expect(screen.getByText('Score result')).toBeVisible();
  });

  it('uses a keyless result when linked response counts are tied', () => {
    const item = {
      id: 0,
      type: 'choice',
      topic: '',
      task: 'Choose',
      solution: '',
      responses: [],
      rating: 0,
    };
    const coolResult = { ...item, id: 1, type: 'result', task: 'Cool', key: 'cool' };
    const uncoolResult = { ...item, id: 2, type: 'result', task: 'Uncool', key: 'uncool' };
    const fallbackResult = { ...item, id: 3, type: 'result', task: 'Undetermined' };
    const store = createAppStore('/tied-results', {}, [item, coolResult, uncoolResult, fallbackResult]);
    store.dispatch(respond({ rating: 4, link: 'cool' }));
    store.dispatch(respond({ rating: 4, link: 'uncool' }));

    render(
      <Provider store={store}>
        <Results endTime={0} handleReset={vi.fn()} />
      </Provider>,
    );

    expect(screen.getByText('Undetermined')).toBeVisible();
  });

  it('uses a keyless result when no linked responses were selected', () => {
    const item = {
      id: 0,
      type: 'choice',
      topic: '',
      task: 'Choose',
      solution: '',
      responses: [],
      rating: 0,
    };
    const linkedResult = { ...item, id: 1, type: 'result', task: 'Linked', key: 'cool' };
    const fallbackResult = { ...item, id: 2, type: 'result', task: 'Undetermined' };
    const store = createAppStore('/no-linked-results', {}, [item, linkedResult, fallbackResult]);

    render(
      <Provider store={store}>
        <Results endTime={0} handleReset={vi.fn()} />
      </Provider>,
    );

    expect(screen.getByText('Undetermined')).toBeVisible();
  });

  it('lists only five-rated cards for a completed hunt', () => {
    const item = {
      id: 0,
      type: 'simple',
      topic: '',
      task: 'Discarded result',
      solution: '',
      responses: [],
      rating: 0,
    };
    const store = createAppStore('/hunt-results', { mode: 'hunt' }, [
      item,
      { ...item, id: 1, task: 'Found one' },
      { ...item, id: 2, task: 'Found two' },
    ]);
    store.dispatch(respond({ itemId: 1, rating: 5 }));
    store.dispatch(respond({ itemId: 2, rating: 5 }));
    store.dispatch(respond({ itemId: 0, rating: 1 }));

    render(
      <Provider store={store}>
        <Results endTime={0} handleReset={vi.fn()} />
      </Provider>,
    );

    const heading = screen.getByText(/Your hunt yielded the following results:/);
    expect(heading.closest('.card')).toBeVisible();
    expect(screen.getByText('Found one')).toBeVisible();
    expect(screen.getByText('Found two')).toBeVisible();
    expect(screen.queryByText('Discarded result')).not.toBeInTheDocument();
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
    expect(screen.getByText('Found one').closest('.card')).not.toBe(heading.closest('.card'));
    expect(screen.getByRole('button', { name: 'Reset' }).closest('.card')).not.toBe(
      screen.getByText('Found two').closest('.card'),
    );
  });

  it('shows the configured no-results message for an empty completed hunt', () => {
    const store = createAppStore(
      '/empty-hunt-results',
      { mode: 'hunt', huntNoResultsMessage: 'Nothing matched your hunt.' },
      [
        {
          id: 0,
          type: 'simple',
          topic: '',
          task: 'Not a match',
          solution: '',
          responses: [],
          rating: 0,
        },
      ],
    );
    store.dispatch(respond({ rating: 1 }));

    render(
      <Provider store={store}>
        <Results endTime={0} handleReset={vi.fn()} />
      </Provider>,
    );

    expect(screen.getByText('Nothing matched your hunt.')).toBeVisible();
    expect(screen.queryByText(/Your hunt yielded the following results/)).not.toBeInTheDocument();
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
  });

  it('counts pages only from completed task text in book mode', () => {
    const store = createAppStore('/book-page-results', { mode: 'book' }, [
      {
        id: 0,
        type: 'simple',
        topic: '',
        task: 'a'.repeat(CHARS_PER_PAGE / 2),
        solution: '',
        responses: [],
        rating: 0,
      },
      {
        id: 1,
        type: 'simple',
        topic: '',
        task: 'b'.repeat(CHARS_PER_PAGE),
        solution: '',
        responses: [],
        rating: 0,
      },
    ]);
    store.dispatch(respond({ rating: 5 }));
    store.dispatch(respond({ rating: 5 }));
    expect(store.getState().kwyjibo.completedCharCount).toBe(CHARS_PER_PAGE * 1.5);

    render(
      <Provider store={store}>
        <Results endTime={0} handleReset={vi.fn()} />
      </Provider>,
    );

    expect(screen.getByText('You completed around 2 pages over 0 seconds.')).toBeVisible();
  });

  it('does not count uncompleted task text in book mode', () => {
    const store = createAppStore('/unfinished-book-results', { mode: 'book' }, [
      {
        id: 0,
        type: 'simple',
        topic: '',
        task: 'a'.repeat(600),
        solution: '',
        responses: [],
        rating: 0,
      },
      {
        id: 1,
        type: 'simple',
        topic: '',
        task: 'b'.repeat(600),
        solution: '',
        responses: [],
        rating: 0,
      },
    ]);
    store.dispatch(respond({ itemId: 0, rating: 5 }));

    render(
      <Provider store={store}>
        <Results endTime={0} handleReset={vi.fn()} />
      </Provider>,
    );

    expect(screen.getByText('You completed around 1 page over 0 seconds.')).toBeVisible();
  });
});
