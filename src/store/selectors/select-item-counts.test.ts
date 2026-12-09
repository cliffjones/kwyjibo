import { selectItemCounts } from './select-item-counts';
import { getTopicKey } from '../helpers/get-topic-key';

describe('selectItemCounts', () => {
  it('counts how many items belong to each topic', () => {
    const state = {
      kwyjibo: {
        items: [
          { topic: 'Science', task: 'Gravity question', solution: 'Answer', responses: [], rating: 0 },
          { topic: '', task: 'Zebra question', solution: 'Answer', responses: [], rating: 0 },
          { topic: 'Science', task: 'Another gravity question', solution: 'Answer', responses: [], rating: 0 },
          { topic: 'Math', task: 'Arithmetic question', solution: 'Answer', responses: [], rating: 0 },
          { topic: 'Math', task: 'Algebra question', solution: 'Answer', responses: [], rating: 0 },
        ],
      },
    } as any;

    expect(selectItemCounts(state)).toEqual({
      [getTopicKey(state.kwyjibo.items[0])]: 2,
      [getTopicKey(state.kwyjibo.items[1])]: 1,
      [getTopicKey(state.kwyjibo.items[3])]: 2,
    });
  });

  it('counts identical labels separately when their topic orders differ', () => {
    const state = {
      kwyjibo: {
        items: [
          { topic: 'Science', topicOrder: 1, task: 'One' },
          { topic: 'Science', topicOrder: 2, task: 'Two' },
          { topic: 'Science', topicOrder: 2, task: 'Three' },
        ],
      },
    } as any;

    expect(selectItemCounts(state)).toEqual({
      [getTopicKey(state.kwyjibo.items[0])]: 1,
      [getTopicKey(state.kwyjibo.items[1])]: 2,
    });
  });
});
