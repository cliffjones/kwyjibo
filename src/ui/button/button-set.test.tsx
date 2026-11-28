import { render, screen } from '@testing-library/react';
import { ButtonSet } from './button-set';
import { Button } from './index';

describe('ButtonSet', () => {
  it('groups button children', () => {
    render(
      <ButtonSet>
        <Button>Continue</Button>
      </ButtonSet>,
    );

    expect(screen.getByRole('button', { name: 'Continue' }).parentElement).toHaveClass('button-set');
  });

  it('uses the title as its accessible name unless overridden', () => {
    const { rerender } = render(
      <ButtonSet title="Actions">
        <Button>Continue</Button>
      </ButtonSet>,
    );

    expect(screen.getByLabelText('Actions')).toBeInTheDocument();

    rerender(
      <ButtonSet title="Actions" aria-label="Available actions">
        <Button>Continue</Button>
      </ButtonSet>,
    );

    expect(screen.getByLabelText('Available actions')).toBeInTheDocument();
  });
});
