import { parseFileData } from './parse-file-data';
import { LANG } from '../constants';
import { tokenizeInline } from '../ui/content/helpers/tokenize-inline';
import { createTaskItem } from './create-task-item';

describe('parseFileData', () => {
  it('parses the card examples shown in the help guide', () => {
    const examples = tokenizeInline(LANG.help).filter((token) => token.type === 'code').map(({ text }) => text);
    const itemFromExample = (start: string) => {
      const example = examples.find((text) => text.startsWith(start));
      if (!example) {
        throw new Error(`Missing help example: ${start}`);
      }
      const [, item] = parseFileData(`# Example\n\n${example.replaceAll('  ', '\n')}`);
      return createTaskItem(item, 0);
    };

    expect(itemFromExample('Drink water.')).toMatchObject({ type: 'reminder', task: 'Drink water.' });
    expect(itemFromExample('What is H2O?')).toMatchObject({ type: 'question', solution: 'Water.' });
    expect(itemFromExample('What is 2 + 2?')).toMatchObject({
      type: 'quiz',
      responses: [
        { text: '4', value: 5 },
        { text: '3', value: 1 },
        { text: '5', value: 1 },
      ],
    });
    expect(itemFromExample('Walk today.')).toMatchObject({ type: 'input', solution: 'Minutes walked?' });
  });

  it('parses array-based config and task data', () => {
    expect(parseFileData('[{"title":"Example"}, {"task":"Question?","solution":"Answer"}, {"task":"Next?"}]')).toEqual([
      { title: 'Example' },
      { task: 'Question?', solution: 'Answer' },
      { task: 'Next?' },
    ]);
  });

  it('parses topic markers and multi-line block data', () => {
    expect(parseFileData('# Science\n\nWhat is gravity?\nA force that pulls objects together.')).toEqual([
      {},
      { topic: 'Science', task: 'What is gravity?', solution: 'A force that pulls objects together.' },
    ]);

    expect(parseFileData('{\n  "heading": "Welcome"\n}\n# Math\n\n2 + 2\n4')).toEqual([
      { heading: 'Welcome' },
      { topic: 'Math', task: '2 + 2', solution: '4' },
    ]);
  });

  it('preserves escaped headings without treating them as topics', () => {
    expect(parseFileData('\n  # First\n\n# Science\n\n  # Question\n  # Answer\n  # Choice')).toEqual([
      {},
      { topic: '', task: '  # First', solution: '' },
      {
        topic: 'Science',
        task: '  # Question',
        responses: [
          { text: '  # Answer', value: 5, order: 0 },
          { text: '  # Choice', value: 1, order: 0 },
        ],
      },
    ]);

    expect(parseFileData('{"title":"Deck"}\n\n  # Heading')).toEqual([
      { title: 'Deck' },
      { topic: '', task: '  # Heading', solution: '' },
    ]);
    expect(parseFileData('  # Question\t  # Answer\n# Topic\n  # Reminder')).toEqual([
      {},
      { topic: '', task: '  # Question', solution: '  # Answer' },
      { topic: 'Topic', task: '  # Reminder', solution: '' },
    ]);
  });

  it('preserves all supported interface message properties in K-format config', () => {
    const config = {
      unableToSaveAppStateMessage: 'Could not save state.',
      clipboardUnavailableMessage: 'Clipboard unavailable.',
      mosaicUrlCopiedMessage: 'Link copied.',
      homeMessage: 'Home',
      mosaicHint: 'Open mosaic',
      streakHint: 'Activity streak',
      mosaicHeading: 'Mosaic',
      sharedMosaicHeading: 'Shared',
      mosaicShareHint: 'Share mosaic',
      mosaicCloseHint: 'Close mosaic',
      mosaicIntro: 'Earn tiles.',
      mosaicOptionsPrompt: 'Choose:',
      lightModeMessage: 'Change theme',
      preloadedDataHeading: 'Decks',
      customDataHeading: 'Custom',
      startButton: 'Begin',
      revealButton: 'Show',
      resetButton: 'Restart',
      yesButton: 'Yes',
      noButton: 'No',
      ratingPrompt: 'How did you do?',
      ratingLabel1: 'One',
      ratingLabel2: 'Two',
      ratingLabel3: 'Three',
      ratingLabel4: 'Four',
      ratingLabel5: 'Five',
      ratingMessage: 'Rated:',
      noCardsMessage: 'No cards.',
      resultsMessage: 'Results',
    };

    expect(parseFileData(JSON.stringify(config))).toEqual([config]);
  });
});
