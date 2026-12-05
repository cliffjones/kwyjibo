import { sortItemsByOrder } from './sort-items-by-order';

describe('sortItemsByOrder', () => {
  const createItem = (id: number, topic: string, task: string, order?: number) => ({
    id,
    type: 'simple',
    topic,
    task,
    solution: '',
    responses: [],
    rating: 0,
    ...(order === undefined ? {} : { order }),
  });

  it('sorts explicit orders first and uses topic and task for ties', () => {
    const items = [
      createItem(0, 'Zulu', 'B'),
      createItem(1, 'Beta', 'C', 2),
      createItem(2, 'Alpha', 'B', 1),
      createItem(3, 'Alpha', 'A', 2),
    ];

    expect(sortItemsByOrder(items).map(({ id }) => id)).toEqual([2, 3, 1, 0]);
  });

  it('sorts unspecified items alphabetically by topic then task', () => {
    const items = [
      createItem(0, 'Beta', 'A'),
      createItem(1, 'Alpha', 'B'),
      createItem(2, 'Alpha', 'A'),
    ];

    expect(sortItemsByOrder(items).map(({ id }) => id)).toEqual([2, 1, 0]);
  });
});
