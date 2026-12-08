import type { HTMLAttributes } from 'react';
import { getClassString } from '../get-class-string';
import { extractLineConfig } from './helpers/extract-line-config';
import { getTextSize } from './helpers/get-text-size';
import { renderContent } from './helpers/render-content';
import './style.scss';
import { tokenizeContent } from './helpers/tokenize-content';

export const Content = ({
  text,
  variant,
  className,
  style,
  ...props
}: HTMLAttributes<HTMLDivElement> & { text: string; variant?: string }) => {
  const { config, content } = extractLineConfig(text);
  const configVariants =
    config == null
      ? []
      : Object.entries(config)
          .filter(([, value]) => value === true)
          .map(([key]) => key);
  const variants = [variant, ...configVariants].filter(Boolean).join(' ');
  const classes = [getClassString('content', variants), className].filter(Boolean).join(' ');
  const fillsContainer = variant?.split(/\s+/).includes('fill') ?? false;

  return (
    <div
      className={classes}
      style={fillsContainer ? { ...style, fontSize: getTextSize(text) } : style}
      {...props}
    >
      {renderContent(tokenizeContent(content))}
    </div>
  );
};
