import { createTaskItem } from './create-task-item';
import { parseFileData } from './parse-file-data';

describe('parseFileData', () => {
  it('parses and infers the supported card types', () => {
    const itemFromExample = (example: string) => {
      const [, item] = parseFileData(`# Example\n\n${example}`);
      return createTaskItem(item, 0);
    };

    expect(itemFromExample('Drink water.')).toMatchObject({ type: 'simple', task: 'Drink water.' });
    expect(itemFromExample('What is H2O?\nWater.')).toMatchObject({ type: 'flash', solution: 'Water.' });
    expect(itemFromExample('What is 2 + 2?\n4\n3\n5')).toMatchObject({
      type: 'choice',
      responses: [
        { text: '4', value: 5 },
        { text: '3', value: 1 },
        { text: '5', value: 1 },
      ],
    });
    expect(itemFromExample('Walk today.\nMinutes walked? {}')).toMatchObject({
      type: 'input',
      solution: 'Minutes walked?',
    });
  });

  it('parses array-based config and task data', () => {
    expect(parseFileData('[{"title":"Example"}, {"task":"Question?","solution":"Answer"}, {"task":"Next?"}]')).toEqual([
      { title: 'Example' },
      { task: 'Question?', solution: 'Answer' },
      { task: 'Next?' },
    ]);
  });

  it('parses unquoted strings in deck, task and response configs', () => {
    const [config, task] = parseFileData(
      '{mode: game, title: A story}\n\n# Story\n\n{key: start} Choose.\n{link: next} Go\n{link: end} Finish',
    );
    expect(config).toEqual({ mode: 'game', title: 'A story' });
    expect(task).toMatchObject({
      key: 'start',
      task: 'Choose.',
      responses: [
        { text: 'Go', link: 'next', value: 5 },
        { text: 'Finish', link: 'end', value: 5 },
      ],
    });
  });

  it('coerces deck, task and response fields in JSON decks', () => {
    expect(parseFileData(
      '[{title:42, binary:"false", ordered:"TRUE", locked:0}, ' +
      '{task:123, topic:5, key:7, default:20, order:"rank 1,234", topicOrder:"missing", ' +
      'responses:[{text:99, link:12, value:"score 3.5", order:"later"}]}]',
    )).toEqual([
      { title: '42', binary: false, ordered: true, locked: false },
      {
        task: '123', topic: '5', key: '7', default: '20', order: 1234, topicOrder: 0,
        responses: [{ text: '99', link: '12', value: 3.5, order: 0 }],
      },
    ]);
  });

  it('coerces deck and line configs before ordering and parsing cards', () => {
    const [config, task] = parseFileData(
      '{heading:123, ordered:"false", binary:"true", locked:1}\n\n' +
      '{key: 7, default: 20, order: "rank -1,234.5"} Count?\nAmount: {}',
    );
    expect(config).toEqual({ heading: '123', ordered: false, binary: true, locked: true });
    expect(task).toMatchObject({ task: 'Count?', key: '7', default: '20', order: -1234.5 });
  });

  it('parses task-level defaults from line configs and JSON', () => {
    const [, lineInput, simple, choice] = parseFileData(
      '# Topic\n\n{key: "q", default: "20"} Count?\nAmount: {}\n\n' +
        '{default: ""} Simple\n\n{default: "unused"} Choice?\nYes\nNo',
    );
    expect(lineInput).toMatchObject({ task: 'Count?', key: 'q', default: '20' });
    expect(createTaskItem(lineInput, 0)).toMatchObject({ type: 'input', solution: 'Amount:', default: '20' });
    expect(simple.default).toBe('');
    expect(choice.default).toBe('unused');

    const [, jsonInput] = parseFileData('[{}, {task:"Count?", type:"input", solution:"Amount:", default:"20"}]');
    expect(createTaskItem(jsonInput, 0)).toMatchObject({ type: 'input', solution: 'Amount:', default: '20' });
  });

  it('parses result types and scores from line and JSON configs', () => {
    const [, lineResult] = parseFileData('{type: result, score: 75} Great work!');
    expect(lineResult).toMatchObject({ task: 'Great work!', type: 'result', score: 75 });

    const [, jsonResult] = parseFileData('[{}, {task:"Try again", type:"result", score:0}]');
    expect(jsonResult).toMatchObject({ task: 'Try again', type: 'result', score: 0 });
  });

  it('does not include result items in ordered task numbering', () => {
    const [, first, result, second] = parseFileData(
      '{ordered:true, mode:game}\n\nFirst\n\n{type:result, score:50} Ending\n\nSecond',
    );

    expect(first.order).toBe(-1);
    expect(result.order).toBeUndefined();
    expect(second.order).toBe(2);
  });

  it('parses task keys and linked response values', () => {
    expect(
      parseFileData(
        '#\n\n{key: "start"} First question?\n{link: "next"} Next\n{link: "other", value: 3} Partial',
      ),
    ).toEqual([
      {},
      {
        topic: '',
        key: 'start',
        task: 'First question?',
        responses: [
          { text: 'Next', value: 5, order: 0, link: 'next' },
          { text: 'Partial', value: 3, order: 0, link: 'other' },
        ],
      },
    ]);

    expect(
      parseFileData(
        '[{}, {"task":"Start","key":"start","responses":[{"text":"Go","link":"next"},{"text":"Stay","value":2,"link":"stay"}]}]',
      ),
    ).toEqual([
      {},
      {
        task: 'Start',
        key: 'start',
        responses: [
          { text: 'Go', value: 5, order: 0, link: 'next' },
          { text: 'Stay', value: 2, order: 0, link: 'stay' },
        ],
      },
    ]);
  });

  it('preserves content layout config while extracting task config', () => {
    const [, task] = parseFileData('{start, order: 2, type: simple} First  Second');

    expect(task).toEqual({
      topic: '',
      type: 'simple',
      task: '{start} First  Second',
      solution: '',
      order: 2,
    });
    expect(createTaskItem(task, 0).task).toBe('{start} First  Second');
  });

  it('fills omitted array response values and orders', () => {
    expect(
      parseFileData(
        '[{}, { "task": "Question?", "responses": [' +
          '{"text":"Correct"}, {"text":"Partial","value":4}, {"text":"Last","order":2}' +
        '] }]',
      ),
    ).toEqual([
      {},
      {
        task: 'Question?',
        responses: [
          { text: 'Correct', value: 5, order: 0 },
          { text: 'Partial', value: 4, order: 0 },
          { text: 'Last', value: 1, order: 2 },
        ],
      },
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

  it('preserves configured escaped headings without treating them as topics', () => {
    expect(parseFileData('{start}  # Spirits\n\n{order: 2, end}   # Wind')).toEqual([
      {},
      { topic: '', task: '{start}  # Spirits', solution: '' },
      { topic: '', task: '{end}   # Wind', solution: '', order: 2 },
    ]);

    expect(parseFileData('{order: 2} # Topic\n\nTask')).toEqual([
      {},
      { topic: 'Topic', topicOrder: 2, task: 'Task', solution: '' },
    ]);
  });

  it('parses task order from inline line configuration', () => {
    expect(parseFileData('{order: 7} Ordered reminder.')).toEqual([
      {},
      { topic: '', task: 'Ordered reminder.', solution: '', order: 7 },
    ]);
    expect(parseFileData('# Topic\n\n{order: -2} Question?\nAnswer.')).toEqual([
      {},
      { topic: 'Topic', task: 'Question?', solution: 'Answer.', order: -2 },
    ]);
  });

  it('parses only order from topic line configuration', () => {
    expect(
      parseFileData('{ order: "3", left: true } # Ordered Topic\n\nQuestion?\n\n# Default Topic\n\nAnother?'),
    ).toEqual([
      {},
      { topic: 'Ordered Topic', topicOrder: 3, task: 'Question?', solution: '' },
      { topic: 'Default Topic', task: 'Another?', solution: '' },
    ]);
  });

  it('does not emit configured topic lines as task items', () => {
    const [, ...items] = parseFileData(
      '{order: 3} # THREE\n\n{order: 1} Test3\n\n{order: 2} Testing 3.\n\n' +
        '{order: 1} # ONE\n\n{order: 1} Test1\n\nTesting 1.\n\n' +
        '{order: 2} # TWO\n\nTest2\n\n{order: 1} Testing 2.',
    );

    expect(items).toEqual([
      { topic: 'THREE', topicOrder: 3, task: 'Test3', solution: '', order: 1 },
      { topic: 'THREE', topicOrder: 3, task: 'Testing 3.', solution: '', order: 2 },
      { topic: 'ONE', topicOrder: 1, task: 'Test1', solution: '', order: 1 },
      { topic: 'ONE', topicOrder: 1, task: 'Testing 1.', solution: '' },
      { topic: 'TWO', topicOrder: 2, task: 'Test2', solution: '' },
      { topic: 'TWO', topicOrder: 2, task: 'Testing 2.', solution: '', order: 1 },
    ]);
  });

  it('automatically numbers topics and cards independently when ordered', () => {
    expect(
      parseFileData(
        '{ ordered }\n\n# First\n\nFirst task\n\n{order: 5} First explicit\n\n' +
          '{order: 8} # Second\n\nSecond task\n\n{order: 2} Second explicit\n\nThird task\n\n' +
          '# Third\n\nThird topic task',
      ),
    ).toEqual([
      { ordered: true },
      { topic: 'First', topicOrder: 1, task: 'First task', solution: '', order: 1 },
      { topic: 'First', topicOrder: 1, task: 'First explicit', solution: '', order: 5 },
      { topic: 'Second', topicOrder: 8, task: 'Second task', solution: '', order: 1 },
      { topic: 'Second', topicOrder: 8, task: 'Second explicit', solution: '', order: 2 },
      { topic: 'Second', topicOrder: 8, task: 'Third task', solution: '', order: 3 },
      { topic: 'Third', topicOrder: 3, task: 'Third topic task', solution: '', order: 1 },
    ]);
  });

  it('preserves definition order for book decks', () => {
    expect(parseFileData('{mode: book}\n\nZulu\n\nAlpha\n\nMiddle')).toEqual([
      { mode: 'book' },
      { topic: '', task: 'Zulu', solution: '', order: 1 },
      { topic: '', task: 'Alpha', solution: '', order: 2 },
      { topic: '', task: 'Middle', solution: '', order: 3 },
    ]);
  });

  it('gives the first game card a default of -1 even when ordered is explicitly enabled', () => {
    const [, ...items] = parseFileData(
      '{mode: game, ordered}\n\n# First\n\nZebra\n\nApple\n\n# Second\n\n{order: 5} Explicit\n\nAnother',
    );
    expect(items.map(({ task, order }) => ({ task, order }))).toEqual([
      { task: 'Zebra', order: -1 },
      { task: 'Apple', order: 2 },
      { task: 'Explicit', order: 5 },
      { task: 'Another', order: 2 },
    ]);
    const [, ...jsonItems] = parseFileData(
      '[{mode: game, ordered: true}, {topic: First, task: Zebra}, {topic: First, task: Apple}]',
    );
    expect(jsonItems.map(({ order }) => order)).toEqual([-1, 2]);
  });

  it('does not count topicless tasks as a topic in ordered decks', () => {
    expect(parseFileData('{ ordered }\n\nStandalone\n\n# First topic\n\nTopic task')).toEqual([
      { ordered: true },
      { topic: '', task: 'Standalone', solution: '', order: 1 },
      { topic: 'First topic', topicOrder: 1, task: 'Topic task', solution: '', order: 1 },
    ]);
  });

  it('applies automatic ordering to array-based task data', () => {
    expect(
      parseFileData(
        '[{ordered:true}, {topic:"A",task:"First"}, {topic:"A",task:"Explicit",order:9}, ' +
          '{topic:"B",task:"Second",topicOrder:4}, {topic:"B",task:"Third"}]',
      ),
    ).toEqual([
      { ordered: true },
      { topic: 'A', topicOrder: 1, task: 'First', order: 1 },
      { topic: 'A', topicOrder: 1, task: 'Explicit', order: 9 },
      { topic: 'B', topicOrder: 4, task: 'Second', order: 1 },
      { topic: 'B', topicOrder: 4, task: 'Third', order: 2 },
    ]);
  });

  it('parses response value and order configuration', () => {
    const [, item] = parseFileData(
      '# Topic\n\nWhich answer?\n{value: 4} Almost\n{order: 2} Fixed second\n{ order: 3, value: 2 } Partially correct',
    );

    expect(item).toMatchObject({
      task: 'Which answer?',
      responses: [
        { text: 'Almost', value: 4, order: 0 },
        { text: 'Fixed second', value: 1, order: 2 },
        { text: 'Partially correct', value: 2, order: 3 },
      ],
    });
  });

  it('clamps response values to the rating range without losing text', () => {
    const [, item] = parseFileData(
      '# Topic\n\nQuestion?\n{value: 9} Too high\n{value: -2} Too low\n{value: "high"} Unchanged',
    );

    expect(item.responses).toEqual([
      { text: 'Too high', value: 5, order: 0 },
      { text: 'Too low', value: 1, order: 0 },
      { text: 'Unchanged', value: 1, order: 0 },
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
