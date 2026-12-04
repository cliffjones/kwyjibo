import { createInitialState } from './create-initial-state';
import { createResetState } from './create-reset-state';

describe('createResetState', () => {
  it('replaces loaded data while preserving user choices and history', () => {
    const saved = createInitialState('/old', { title: 'Old' }, [], 'Custom');
    saved.selectedTopics = ['Chosen'];
    saved.history = [{ time: 1, type: 'task', topic: 'Chosen', task: 'Done', rating: 5 }];
    saved.resolvedCustomData = 'Resolved';
    saved.scrollPositions = { '/old': 27.5 };
    const item = { id: 4, type: 'task', topic: 'Chosen', task: 'New', solution: '', responses: [], rating: 0 };

    const reset = createResetState(saved, '/new', [{ title: 'New' }, item]);

    expect(reset).toMatchObject({
      sourcePath: '/new',
      configData: { title: 'New' },
      items: [expect.objectContaining({ task: 'New' })],
      customData: 'Custom',
      resolvedCustomData: 'Resolved',
      selectedTopics: ['Chosen'],
      history: saved.history,
      scrollPositions: { '/old': 27.5 },
      initializing: true,
    });
  });
});
