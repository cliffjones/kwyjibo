import type { InputHTMLAttributes } from 'react';
import './style.scss';

export const Option = ({
  value,
  label,
  title,
  'aria-label': ariaLabel,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & {
  label: string;
}) => (
  <label className="option">
    <input
      type="checkbox"
      value={value}
      title={title}
      aria-label={ariaLabel ?? title}
      {...props}
    />
    {value ? label : <em>{label}</em>}
  </label>
);
