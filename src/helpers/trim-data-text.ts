import { normalizeText } from '../utils/normalize-text';

// Preserve the leading spaces that distinguish a content heading from a topic.
export const trimDataText = (text: string): string => {
  const normalizedText = normalizeText(text);
  const withoutLeadingBlankLines = normalizedText.replace(/^(?:[ \t]*\n)+/, '');
  return /^ {2,}# /.test(withoutLeadingBlankLines) ? withoutLeadingBlankLines.trimEnd() : normalizedText.trim();
};
