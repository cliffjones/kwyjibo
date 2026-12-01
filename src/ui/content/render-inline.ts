import type { ReactNode } from 'react';
import { renderInlineToken } from './render-inline-token';
import { tokenizeInline } from './tokenize-inline';

// Tokenizes and renders inline markup within a text segment.
export const renderInline = (value: string): ReactNode[] =>
  tokenizeInline(value).map((token, index) => renderInlineToken(token, index));
