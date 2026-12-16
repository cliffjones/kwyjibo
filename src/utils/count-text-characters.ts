export const countTextCharacters = (value: string): number =>
  value.replace(/[\p{P}\p{Z}\s]/gu, '').length;
