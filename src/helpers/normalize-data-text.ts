import { trimDataText } from './trim-data-text';
import { normalizeText } from '../utils/normalize-text';

export const normalizeDataText = (text: string) => {
  // Standardize line breaks.
  const newText = normalizeText(trimDataText(text));

  // If the data contains tab characters, convert it from compact mode.
  if (newText.includes('\t')) {
    return newText.replaceAll('\n', '\n\n').replaceAll('\t', '\n');
  }

  // If no lines have been skipped, take each line as its own separate item.
  if (!newText.includes('\n\n')) {
    return newText.replaceAll('\n', '\n\n');
  }

  return newText;
};
