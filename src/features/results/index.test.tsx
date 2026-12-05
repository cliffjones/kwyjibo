import { fireEvent, render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { createAppStore } from '../../store';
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

    expect(screen.getByRole('heading', { name: 'No cards selected.' })).toBeVisible();
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(handleReset).toHaveBeenCalledOnce();
  });
});
