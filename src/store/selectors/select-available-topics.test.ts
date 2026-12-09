import { selectAvailableTopics } from './select-available-topics';
import { getTopicKey } from '../helpers/get-topic-key';

describe('selectAvailableTopics', () => {
  it('returns unique topics by explicit order, then alphabetically', () => {
    const state = {
      kwyjibo: {
        items: [
          { topic: 'Science', task: 'Gravity question', solution: 'Answer', responses: [], rating: 0 },
          { topic: '', task: 'Zebra question', solution: 'Answer', responses: [], rating: 0 },
          {
            topic: 'Science',
            topicOrder: 2,
            task: 'Another gravity question',
            solution: 'Answer',
            responses: [],
            rating: 0,
          },
          {
            topic: 'Math',
            topicOrder: -1,
            task: 'Arithmetic question',
            solution: 'Answer',
            responses: [],
            rating: 0,
          },
        ],
      },
    } as any;

    expect(selectAvailableTopics(state)).toEqual([
      { key: getTopicKey(state.kwyjibo.items[3]), label: 'Math', order: -1 },
      { key: getTopicKey(state.kwyjibo.items[0]), label: 'Science', order: 0 },
      { key: getTopicKey(state.kwyjibo.items[1]), label: 'Zebra question', order: 0 },
      { key: getTopicKey(state.kwyjibo.items[2]), label: 'Science', order: 2 },
    ]);
  });

  it('treats an unset topic order as zero', () => {
    const state = {
      kwyjibo: {
        items: [
          { topic: 'Later', topicOrder: 1, task: 'Later question' },
          { topic: 'First', task: 'First question' },
          { topic: 'Earlier', topicOrder: -1, task: 'Earlier question' },
        ],
      },
    } as any;

    expect(selectAvailableTopics(state).map(({ label }) => label)).toEqual(['Earlier', 'First', 'Later']);
  });

  it('keeps identically labeled topics separate when their orders differ', () => {
    const state = {
      kwyjibo: {
        items: [
          { topic: 'Repeated', topicOrder: 2, task: 'Later question' },
          { topic: 'Repeated', topicOrder: 1, task: 'Earlier question' },
          { topic: 'Repeated', topicOrder: 1, task: 'Another earlier question' },
        ],
      },
    } as any;

    expect(selectAvailableTopics(state)).toEqual([
      { key: getTopicKey(state.kwyjibo.items[1]), label: 'Repeated', order: 1 },
      { key: getTopicKey(state.kwyjibo.items[0]), label: 'Repeated', order: 2 },
    ]);
  });

  it('orders topicless items by their card order', () => {
    const state = {
      kwyjibo: {
        items: [
          { topic: '', task: 'Middle', order: 1 },
          { topic: '', task: 'First', order: -2 },
          { topic: '', task: 'Default' },
        ],
      },
    } as any;

    expect(selectAvailableTopics(state).map(({ label }) => label)).toEqual(['First', 'Default', 'Middle']);
  });
});
