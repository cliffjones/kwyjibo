import { sortItemsByOrder } from './sort-items-by-order';

describe('sortItemsByOrder', () => {
  const createItem = (id: number, topic: string, task: string, order?: number, topicOrder?: number) => ({
    id,
    type: 'simple',
    topic,
    task,
    solution: '',
    responses: [],
    rating: 0,
    ...(order === undefined ? {} : { order }),
    ...(topicOrder === undefined ? {} : { topicOrder }),
  });

  it('sorts by topic order and then by card order within each topic', () => {
    const items = [
      createItem(0, 'Zulu', 'B', -10),
      createItem(1, 'Beta', 'C', 2, 2),
      createItem(2, 'Alpha', 'B', 1),
      createItem(3, 'Alpha', 'A', 2, 1),
    ];

    expect(sortItemsByOrder(items).map(({ id }) => id)).toEqual([2, 0, 3, 1]);
  });

  it('sorts unspecified items alphabetically by topic then task', () => {
    const items = [
      createItem(0, 'Beta', 'A'),
      createItem(1, 'Alpha', 'B'),
      createItem(2, 'Alpha', 'A'),
    ];

    expect(sortItemsByOrder(items).map(({ id }) => id)).toEqual([2, 1, 0]);
  });

  it('treats unset topic and card orders as zero', () => {
    const items = [
      createItem(0, 'Zulu', 'Later', 1, 1),
      createItem(1, 'Zulu', 'First', undefined, 1),
      createItem(2, 'Alpha', 'Earlier', -1, -1),
      createItem(3, 'Beta', 'Default topic'),
    ];

    expect(sortItemsByOrder(items).map(({ id }) => id)).toEqual([2, 3, 1, 0]);
  });

  it('keeps identical topic labels with different orders in separate groups', () => {
    const items = [
      createItem(0, 'Repeated', 'Later B', 2, 2),
      createItem(1, 'Repeated', 'Earlier B', 2, 1),
      createItem(2, 'Repeated', 'Later A', 1, 2),
      createItem(3, 'Repeated', 'Earlier A', 1, 1),
    ];

    expect(sortItemsByOrder(items).map(({ id }) => id)).toEqual([3, 1, 2, 0]);
  });

  it('presents topicless items by their card order', () => {
    const items = [
      createItem(0, '', 'Middle', 1),
      createItem(1, '', 'First', -2),
      createItem(2, '', 'Default'),
    ];

    expect(sortItemsByOrder(items).map(({ id }) => id)).toEqual([1, 2, 0]);
  });
});
