import type { HTMLAttributes } from 'react';
import { getClassString } from '../get-class-string';
import './style.scss';

export const Box = ({
  variant,
  title,
  className,
  'aria-label': ariaLabel,
  ...props
}: HTMLAttributes<HTMLElement> & { variant?: string }) => {
  const Component = variant?.split(/\s+/).includes('inline') ? 'span' : 'div';
  const classes = [getClassString('box', variant), className].filter(Boolean).join(' ');
  return (
    <Component
      className={classes}
      title={title}
      aria-label={ariaLabel ?? title}
      {...props}
    />
  );
};
