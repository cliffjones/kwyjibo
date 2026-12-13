import { fireEvent, render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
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
});
