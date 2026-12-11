import { useId, useLayoutEffect, useRef, useState, type ComponentProps, type InputHTMLAttributes } from 'react';
import { Button } from '../button';
import { getClassString } from '../get-class-string';
import { Icon } from '../icon';
import type { IconName } from '../icon/types';
import './style.scss';
import type { SelectorOption } from './types';

export const SelectorInput = ({
  icon,
  options,
  onSelect,
  onBlur,
  title,
  variant,
  'aria-label': ariaLabel,
  ...props
}: Omit<InputHTMLAttributes<HTMLInputElement>, 'list' | 'onSelect'> & {
  icon?: IconName;
  options: SelectorOption[];
  onSelect: (value: string) => void;
  variant?: string;
}) => {
  const listId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [isOpen, setIsOpen] = useState(!icon);
  const [value, setValue] = useState(typeof props.value === 'string' ? props.value : '');

  useLayoutEffect(() => {
    if (isOpen && icon) {
      inputRef.current?.focus();
      if (typeof inputRef.current?.showPicker === 'function') {
        inputRef.current.showPicker();
      }
    }
  }, [icon, isOpen]);

  const select = (nextValue: string, allowEmpty = false) => {
    const trimmedValue = nextValue.trim();
    if (!trimmedValue && !allowEmpty) {
      return;
    }
    onSelect(trimmedValue);
    if (icon) {
      setIsOpen(false);
      setValue('');
    }
  };

  const submit: NonNullable<ComponentProps<'form'>['onSubmit']> = (event) => {
    event.preventDefault();
    select(value);
  };

  const selector = (
    <form className={getClassString('selector-input', icon ? 'menu' : undefined)} onSubmit={submit}>
      <span className="selector-control">
        <input
          {...props}
          ref={inputRef}
          className={getClassString('selector', icon ? `menu ${variant ?? ''}` : variant)}
          list={listId}
          title={title}
          aria-label={ariaLabel ?? title}
          autoComplete="off"
          autoFocus={Boolean(icon)}
          value={props.value === undefined ? value : props.value}
          onChange={(event) => {
            props.onChange?.(event);
            const nextValue = event.currentTarget.value;
            setValue(nextValue);
            if (!nextValue && typeof event.currentTarget.showPicker === 'function') {
              event.currentTarget.showPicker();
            }
            const selectedOption =
              nextValue === ''
                ? undefined
                : options.find((option) => option.label === nextValue || option.value === nextValue);
            if (selectedOption) {
              select(selectedOption.value, true);
            }
          }}
          onBlur={(event) => {
            onBlur?.(event);
            if (icon) {
              setIsOpen(false);
            }
          }}
        />
        <Icon name="point-down" />
      </span>
      <datalist id={listId}>
        {options.map(({ label, value: optionValue }) => (
          <option key={optionValue} value={label} />
        ))}
      </datalist>
    </form>
  );

  if (icon) {
    return (
      <span className="selector-trigger">
        <Button
          variant="text"
          onClick={() => setIsOpen(true)}
          title={title}
          aria-label={ariaLabel}
          disabled={props.disabled}
          aria-expanded={isOpen}
        >
          <Icon name={icon} />
        </Button>
        {isOpen ? selector : null}
      </span>
    );
  }

  return selector;
};
