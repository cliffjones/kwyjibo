import type { HTMLAttributes } from 'react';
import { getClassString } from '../get-class-string';
import './style.scss';

export const ButtonSet = ({
  variant,
  children,
  title,
  'aria-label': ariaLabel,
  ...props
}: HTMLAttributes<HTMLDivElement> & { variant?: string }) => (
  <div
    className={getClassString('button-set', variant)}
    title={title}
    aria-label={ariaLabel ?? title}
    {...props}
  >
    {children}
  </div>
);
