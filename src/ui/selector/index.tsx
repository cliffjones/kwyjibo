import { useLayoutEffect, useRef, useState, type ChangeEvent, type FocusEvent, type SelectHTMLAttributes } from 'react';
import { Button } from '../button';
import { getClassString } from '../get-class-string';
import { Icon } from '../icon';
import type { IconName } from '../icon/types';
import './style.scss';

export const Selector = ({
  variant,
  icon,
  onChange,
  onBlur,
  children,
  title,
  'aria-label': ariaLabel,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement> & { variant?: string; icon?: IconName }) => {
  const [isOpen, setIsOpen] = useState(false);
  const selectorRef = useRef<HTMLSelectElement>(null);
  const pickerRequested = useRef(false);

  useLayoutEffect(() => {
    if (!icon || !isOpen || !pickerRequested.current) {
      return;
    }

    pickerRequested.current = false;
    const select = selectorRef.current;
    if (!select) {
      return;
    }

    select.focus();
    if (typeof select.showPicker === 'function') {
      select.showPicker();
    }
  }, [icon, isOpen]);

  const handleChange = (event: ChangeEvent<HTMLSelectElement>) => {
    onChange?.(event);
    if (icon) {
      setIsOpen(false);
    }
  };

  const handleBlur = (event: FocusEvent<HTMLSelectElement>) => {
    onBlur?.(event);
    if (icon) {
      setIsOpen(false);
    }
  };

  const handleOpen = () => {
    pickerRequested.current = true;
    setIsOpen(true);
  };

  if (icon) {
    return (
      <span className="selector-trigger">
        <Button
          variant="text"
          onClick={handleOpen}
          title={title}
          aria-label={ariaLabel}
          disabled={props.disabled}
          aria-expanded={isOpen}
        >
          <Icon name={icon} />
        </Button>
        {isOpen ? (
          <span className="selector-control selector-control--menu">
            <select
              ref={selectorRef}
              className={getClassString('selector', `menu ${variant ?? ''}`)}
              autoFocus
              onChange={handleChange}
              onBlur={handleBlur}
              title={title}
              aria-label={ariaLabel ?? title}
              {...props}
            >
              {children}
            </select>
            <Icon name="point-down" />
          </span>
        ) : null}
      </span>
    );
  }

  return (
    <span className="selector-control">
      <select
        ref={selectorRef}
        className={getClassString('selector', variant)}
        onChange={handleChange}
        onBlur={handleBlur}
        title={title}
        aria-label={ariaLabel ?? title}
        {...props}
      >
        {children}
      </select>
      <Icon name="point-down" />
    </span>
  );
};
