import type { TableHTMLAttributes } from 'react';
import './style.scss';

export const Table = ({ className, ...props }: TableHTMLAttributes<HTMLTableElement>) => (
  <table className={['table', className].filter(Boolean).join(' ')} {...props} />
);
