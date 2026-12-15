import { fireEvent, render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { createAppStore } from '../../store';
import { Rating } from './index';

describe('Rating', () => {
  it('uses configured prompt and rating labels', () => {
    const store = createAppStore('/custom-rating', {
      ratingPrompt: 'How was that?',
      ratingLabel1: 'Custom one',
      ratingLabel2: 'Custom two',
      ratingLabel3: 'Custom three',
      ratingLabel4: 'Custom four',
      ratingLabel5: 'Custom five',
    });

    render(
      <Provider store={store}>
        <Rating handleRating={vi.fn()} />
      </Provider>,
    );

    expect(screen.getByText('How was that?')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Custom one' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Custom two' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Custom three' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Custom four' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Custom five' })).toBeInTheDocument();
  });

  it('uses the hunt prompt in hunt mode', () => {
    const store = createAppStore('/hunt-rating', { mode: 'hunt' });
    render(
      <Provider store={store}>
        <Rating handleRating={vi.fn()} />
      </Provider>,
    );

    expect(screen.getByText('Is this what you’re looking for?')).toBeInTheDocument();
  });

  it.each([
    ['No.', 1],
    ['Not really.', 2],
    ['Kind of.', 3],
    ['Pretty much.', 4],
    ['Yes!', 5],
  ])('reports the selected confidence rating "%s"', (label, rating) => {
    const handleRating = vi.fn();
    const store = createAppStore('/rating-defaults');
    render(
      <Provider store={store}>
        <Rating handleRating={handleRating} />
      </Provider>,
    );

    fireEvent.click(screen.getByTitle(label));
    expect(handleRating).toHaveBeenCalledWith(rating);
  });

  it('shows only the configured binary completion button', () => {
    const handleRating = vi.fn();
    const store = createAppStore('/binary-rating', { binaryRatingLabel: 'Finished' });
    render(
      <Provider store={store}>
        <Rating binary handleRating={handleRating} />
      </Provider>,
    );

    expect(screen.queryByText('Got it?')).not.toBeInTheDocument();
    expect(screen.getAllByRole('button')).toHaveLength(1);
    fireEvent.click(screen.getByRole('button', { name: 'Finished' }));
    expect(handleRating).toHaveBeenCalledWith(5);
    expect(screen.getByRole('button', { name: 'Finished' }).querySelector('.icon')).toBeInTheDocument();
  });
});
