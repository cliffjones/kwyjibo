import { fireEvent, render, screen } from '@testing-library/react';
import { SelectorInput } from './selector-input';

describe('SelectorInput', () => {
  it('opens from an icon, displays options, and selects an existing value', () => {
    const onSelect = vi.fn();
    const { container } = render(
      <SelectorInput
        icon="deck"
        title="Choose a deck"
        options={[{ label: 'Fitness', value: '/fitness' }]}
        onSelect={onSelect}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Choose a deck' }));

    const input = screen.getByRole('combobox', { name: 'Choose a deck' });
    expect(screen.getByRole('button', { name: 'Choose a deck' })).toHaveAttribute('aria-expanded', 'true');
    expect(input).toHaveClass('selector--menu');
    expect(input.parentElement?.querySelector('svg')).toBeInTheDocument();
    expect(container.querySelector('option')).toHaveValue('Fitness');
    expect(container.querySelector('option')).not.toHaveAttribute('label');

    fireEvent.change(input, { target: { value: 'Fitness' } });
    expect(onSelect).toHaveBeenCalledWith('/fitness');
    expect(screen.getByRole('button', { name: 'Choose a deck' })).toBeInTheDocument();
  });

  it('submits a new value and closes on blur', () => {
    const onSelect = vi.fn();
    render(<SelectorInput icon="deck" title="Choose a deck" options={[]} onSelect={onSelect} />);

    fireEvent.click(screen.getByRole('button', { name: 'Choose a deck' }));
    const input = screen.getByRole('combobox', { name: 'Choose a deck' });
    fireEvent.change(input, { target: { value: '/new-deck' } });
    fireEvent.submit(input.closest('form')!);
    expect(onSelect).toHaveBeenCalledWith('/new-deck');

    fireEvent.click(screen.getByRole('button', { name: 'Choose a deck' }));
    fireEvent.blur(screen.getByRole('combobox', { name: 'Choose a deck' }));
    expect(screen.getByRole('button', { name: 'Choose a deck' })).toBeInTheDocument();
  });

  it('selects an existing option with an empty value', () => {
    const onSelect = vi.fn();
    render(
      <SelectorInput
        icon="deck"
        title="Choose a deck"
        options={[{ label: '(Kwyjibo)', value: '' }]}
        onSelect={onSelect}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Choose a deck' }));
    fireEvent.change(screen.getByRole('combobox', { name: 'Choose a deck' }), { target: { value: '(Kwyjibo)' } });

    expect(onSelect).toHaveBeenCalledWith('');
  });

  it('stays open when a custom value is cleared', () => {
    const onSelect = vi.fn();
    const showPicker = vi.fn();
    const descriptor = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'showPicker');
    Object.defineProperty(HTMLInputElement.prototype, 'showPicker', {
      configurable: true,
      value: showPicker,
    });

    try {
      render(
        <SelectorInput
          icon="deck"
          title="Choose a deck"
          options={[
            { label: '(Kwyjibo)', value: '' },
            { label: 'fitness (Fitness)', value: 'fitness' },
          ]}
          onSelect={onSelect}
        />,
      );

      fireEvent.click(screen.getByRole('button', { name: 'Choose a deck' }));
      const input = screen.getByRole('combobox', { name: 'Choose a deck' });
      fireEvent.change(input, { target: { value: 'custom' } });
      fireEvent.change(input, { target: { value: '' } });

      expect(onSelect).not.toHaveBeenCalled();
      expect(input).toBeInTheDocument();
      expect(input).toHaveValue('');
      expect(input.closest('form')?.querySelectorAll('option')).toHaveLength(2);
      expect(showPicker).toHaveBeenCalledTimes(2);
    } finally {
      if (descriptor) {
        Object.defineProperty(HTMLInputElement.prototype, 'showPicker', descriptor);
      } else {
        Reflect.deleteProperty(HTMLInputElement.prototype, 'showPicker');
      }
    }
  });
});
