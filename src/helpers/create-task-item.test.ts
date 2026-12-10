import { ITEM_TYPES } from './constants';
import { createTaskItem } from './create-task-item';

describe('createTaskItem', () => {
  it('infers a simple type when there is no answer', () => {
    expect(createTaskItem({ task: 'Remember to hydrate.' }, 7)).toEqual({
      task: 'Remember to hydrate.',
      topic: '',
      type: ITEM_TYPES.simple,
      solution: '',
      responses: [],
      id: 7,
      rating: 0,
    });
  });

  it('infers a flash type when there is an answer', () => {
    expect(createTaskItem({ task: 'What is DNA?', solution: 'A hereditary molecule.' }, 9)).toEqual({
      task: 'What is DNA?',
      topic: '',
      type: ITEM_TYPES.flash,
      solution: 'A hereditary molecule.',
      responses: [],
      id: 9,
      rating: 0,
    });
  });

  it('seeds shuffled ratings from task order only when requested', () => {
    const item = { task: 'Ordered', order: 8 };
    expect(createTaskItem(item, 1).rating).toBe(8 / Number.MAX_SAFE_INTEGER);
    expect(createTaskItem(item, 1, false).rating).toBe(0);
  });

  it('parses and normalizes input defaults from JSON5 config', () => {
    expect(createTaskItem(
      { task: 'Do pushups.', solution: 'How many? {default: 20}' },
      1,
    )).toMatchObject({
      type: ITEM_TYPES.input,
      solution: 'How many?',
      default: '20',
    });

    expect(createTaskItem(
      { task: 'Write.', solution: 'Answer? {default: "hello"}' },
      1,
    )).toMatchObject({ default: 'hello' });
  });

  it('keeps task defaults unless an input marker supplies its own', () => {
    expect(createTaskItem({ task: 'Write.', default: '', solution: 'Answer? {}' }, 1)).toMatchObject({
      type: ITEM_TYPES.input,
      default: '',
    });
    expect(createTaskItem({ task: 'Write.', default: 'task', solution: 'Answer? {default: "marker"}' }, 1))
      .toMatchObject({ default: 'marker' });
  });
});
