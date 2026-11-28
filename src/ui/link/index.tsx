import type { AnchorHTMLAttributes } from 'react';
import { getClassString } from '../get-class-string';
import './style.scss';

export const Link = ({
  variant,
  children,
  href,
  title,
  'aria-label': ariaLabel,
  ...props
}: AnchorHTMLAttributes<HTMLAnchorElement> & { variant?: string }) => {
  const isExternal = href?.startsWith('http');
  if (isExternal) {
    props.target = '_blank';
  }
  return (
    <a
      className={getClassString('link', isExternal ? [variant, 'external'].filter(Boolean).join(' ') : variant)}
      href={href}
      title={title}
      aria-label={ariaLabel ?? title}
      {...props}
    >
      {children}
    </a>
  );
};
