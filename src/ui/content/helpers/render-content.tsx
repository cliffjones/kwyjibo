import type { ReactNode } from 'react';
import { renderInlineToken } from './render-inline-token';
import { tokenizeInline } from './tokenize-inline';
import type { ContentToken } from '../types';

// Tokenizes and renders inline markup within a text segment.
const renderInline = (value: string): ReactNode[] =>
  tokenizeInline(value).map((token, index) => renderInlineToken(token, index));

// Renders text segments and groups consecutive list items into lists.
export const renderContent = (tokens: ContentToken[]): ReactNode[] => {
  const content: ReactNode[] = [];
  let index = 0;

  while (index < tokens.length) {
    const token = tokens[index];
    if (token.type === 'text') {
      content.push(...renderInline(token.text));
      index++;
      continue;
    }

    const items: ReactNode[] = [];
    while (tokens[index]?.type === 'list-item') {
      const item = tokens[index];
      if (item.type === 'list-item') {
        items.push(
          <li key={items.length} className="content-list-item">
            {renderInline(item.text)}
          </li>,
        );
      }
      index++;
    }
    content.push(
      <ul key={index} className="content-list">
        {items}
      </ul>,
    );
  }

  return content;
};
