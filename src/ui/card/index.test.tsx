import { fireEvent, render, screen } from '@testing-library/react';
import { Card } from './index';

describe('Card', () => {
  it('renders a heading and arbitrary children without a store', () => {
    render(<Card heading="Heading"><p>Body</p></Card>);

    expect(screen.getByRole('heading', { name: 'Heading' })).toBeInTheDocument();
    expect(screen.getByText('Body')).toBeInTheDocument();
    expect(screen.getByText('Body').closest('.card')).not.toHaveClass('card--has-toolbar');
  });

  it.each(['left', 'right'])('adds toolbar spacing and renders interactive %s controls', (side) => {
    const onClick = vi.fn();
    const toolbar = <button onClick={onClick}>Action</button>;
    render(
      <Card
        role="status"
        className="custom"
        leftToolbar={side === 'left' ? toolbar : undefined}
        rightToolbar={side === 'right' ? toolbar : undefined}
      >
        Body
      </Card>,
    );

    expect(screen.getByRole('status')).toHaveClass('card', 'card--has-toolbar', 'custom');
    fireEvent.click(screen.getByRole('button', { name: 'Action' }));
    expect(onClick).toHaveBeenCalledOnce();
  });
});
