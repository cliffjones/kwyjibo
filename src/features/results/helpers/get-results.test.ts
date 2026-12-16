import { getResults } from './get-results';
import { CHARS_PER_PAGE } from '../../../constants';

describe('getResults', () => {
  it('returns a no-cards message when no cards are selected', () => {
    expect(getResults(0, 0, 0, 0, 0)).toBe('No cards selected.');
  });

  it('formats a mastery summary from the deck stats', () => {
    expect(getResults(3, 4, 2, 0, 0)).toBe('You completed 3 cards with 50% accuracy over 0 seconds.');
  });

  it('uses configured no-cards and results messages', () => {
    expect(getResults(0, 0, 0, 0, 0, { noCardsMessage: 'Nothing here.' })).toBe('Nothing here.');
    expect(
      getResults(2, 4, 1, 0, 0, { resultsMessage: 'Solved {} {card|cards} at {}% in {}.' }),
    ).toBe('Solved 2 cards at 100% in 0 seconds.');
  });

  it('formats a binary summary without accuracy', () => {
    expect(getResults(3, 12, 3, 0, 0, { binary: true })).toBe('You completed 3 cards over 0 seconds.');
  });

  it.each(['book', 'game'])('uses the book summary in %s mode', (mode) => {
    expect(getResults(3, 12, 3, 0, 0, { mode, binary: true }, CHARS_PER_PAGE + 1))
      .toBe('You completed around 2 pages over 0 seconds.');
  });

  it('uses a configured book summary', () => {
    expect(
      getResults(
        3,
        12,
        3,
        0,
        0,
        { mode: 'book', bookResultsMessage: 'Finished {} {page|pages} in {}.' },
        CHARS_PER_PAGE + 1,
      ),
    ).toBe('Finished 2 pages in 0 seconds.');
  });
});
