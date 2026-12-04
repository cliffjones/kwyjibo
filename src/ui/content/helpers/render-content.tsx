import { Fragment, type ReactNode } from 'react';
import { renderInlineToken } from './render-inline-token';
import { tokenizeInline } from './tokenize-inline';
import type { ContentToken } from '../types';

// Tokenizes and renders inline markup within a text segment.
const renderInline = (value: string): ReactNode[] =>
  tokenizeInline(value).map((token, index) => renderInlineToken(token, index));

// Renders text and headings and groups consecutive list items into lists.
export const renderContent = (tokens: ContentToken[]): ReactNode[] => {
  const content: ReactNode[] = [];
  let index = 0;

  while (index < tokens.length) {
    const token = tokens[index];
    if (token.type === 'text') {
      content.push(<Fragment key={`text-${index}`}>{renderInline(token.text)}</Fragment>);
      index++;
      continue;
    }

    if (token.type === 'heading') {
      const level = token.level ?? 3;
      const Heading = level === 4 ? 'h4' : 'h3';
      content.push(
        <Heading
          key={`heading-${index}`}
          className={`content-heading${level === 4 ? ' content-heading--secondary' : ''}`}
        >
          {renderInline(token.text)}
        </Heading>,
      );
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
      <ul key={`list-${index}`} className="content-list">
        {items}
      </ul>,
    );
  }

  return content;
};
