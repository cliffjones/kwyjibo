// Preserve the leading spaces that distinguish a content heading from a topic.
export const trimDataText = (text: string): string => {
  const withoutLeadingBlankLines = text.replace(/^(?:[ \t]*\r?\n)+/, '');
  return /^ {2,}# /.test(withoutLeadingBlankLines) ? withoutLeadingBlankLines.trimEnd() : text.trim();
};
