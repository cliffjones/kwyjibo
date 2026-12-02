import type { HTMLAttributes, ReactNode } from 'react';
import './style.scss';

export const Card = ({
  children,
  className,
  heading,
  leftToolbar,
  rightToolbar,
  ...props
}: HTMLAttributes<HTMLElement> & {
  heading?: string;
  leftToolbar?: ReactNode;
  rightToolbar?: ReactNode;
}) => (
  <section
    className={['card', leftToolbar || rightToolbar ? 'card--has-toolbar' : '', className].filter(Boolean).join(' ')}
    {...props}
  >
    {leftToolbar || rightToolbar ? (
      <div className="card-toolbar" dir="ltr">
        <div className="card-toolbar-left">{leftToolbar}</div>
        <div className="card-toolbar-right">{rightToolbar}</div>
      </div>
    ) : null}
    {heading ? <h2 className="card-heading">{heading}</h2> : null}
    {children}
  </section>
);
