import type { SelectorOption } from '../../../ui/selector/types';
import { getCachedDecks } from './get-cached-decks';

// Compiles a list of selector options for all cached decks.
export const getCachedDeckOptions = (): SelectorOption[] =>
  getCachedDecks()
    .map(({ path, title }) => {
      const value = path.slice(1);
      const distinctTitle =
        (title && title.toLocaleLowerCase() !== value.toLocaleLowerCase() ? title : '') || (value ? '' : 'Kwyjibo');
      return {
        label: `${value}${value && distinctTitle ? ' ' : ''}${distinctTitle ? `(${distinctTitle})` : ''}`,
        value,
      };
    })
    .sort((left, right) => {
      if (!left.value) {
        return -1;
      }
      if (!right.value) {
        return 1;
      }
      return left.value.localeCompare(right.value, undefined, { sensitivity: 'base' });
    });
