import type { ImgHTMLAttributes } from 'react';
import { getClassString } from '../get-class-string';
import './style.scss';

export const Image = ({
  variant,
  title,
  'aria-label': ariaLabel,
  ...props
}: ImgHTMLAttributes<HTMLImageElement> & { variant?: string }) => (
  <img
    className={getClassString('image', variant)}
    title={title}
    aria-label={ariaLabel ?? title}
    {...props}
  />
);
