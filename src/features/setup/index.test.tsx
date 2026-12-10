import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { ITEM_TYPES } from '../../helpers/constants';
import { createAppStore } from '../../store';
import { setCustomData } from '../../store/actions';
import { createInitialState } from '../../store/helpers/create-initial-state';
import { getStorageKey } from '../../store/helpers/get-storage-key';
import { getTopicKey } from '../../store/helpers/get-topic-key';
import type { TaskItem } from '../../types';
import { Setup } from './index';

const items: TaskItem[] = [
  {
    id: 0,
    type: ITEM_TYPES.choice,
    topic: 'Zulu',
    task: 'Question Z?',
    solution: 'Answer Z.',
    responses: [],
    rating: 0,
  },
  {
    id: 1,
    type: ITEM_TYPES.choice,
    topic: 'Alpha',
    task: 'Question A?',
    solution: 'Answer A.',
    responses: [],
    rating: 0,
  },
  {
    id: 2,
    type: ITEM_TYPES.choice,
    topic: 'Alpha',
    task: 'Another question A?',
    solution: 'Another answer A.',
    responses: [],
    rating: 0,
  },
];

describe('Setup', () => {
  it('uses configured headings and start-button text', () => {
    const store = createAppStore(
      '/custom-setup',
      {
        heading: 'Choose a deck',
        preloadedDataHeading: 'Available decks:',
        customDataHeading: 'Enter a deck:',
        startButton: 'Begin',
      },
      items,
    );

    render(
      <Provider store={store}>
        <Setup customData="custom deck" handleTextChange={vi.fn()} />
      </Provider>,
    );

    expect(screen.getByText('Choose a deck')).toBeInTheDocument();
    expect(screen.getByText('Available decks:')).toBeInTheDocument();
    expect(screen.getByLabelText('Enter a deck:')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Begin' })).toBeInTheDocument();
  });

  it('lists unique topics in order, updates selection, and starts the deck', async () => {
    const store = createAppStore('/test', {}, items);
    store.dispatch(setCustomData(''));
    const handleTextChange = vi.fn();

    render(
      <Provider store={store}>
        <Setup customData="custom deck" handleTextChange={handleTextChange} />
      </Provider>,
    );

    expect(screen.getAllByRole('checkbox').map((option) => option.parentElement?.textContent)).toEqual([
      'Alpha (2)',
      'Zulu',
    ]);
    expect(screen.getByLabelText('Custom card data:')).toHaveValue('custom deck');
    expect(screen.getByRole('button', { name: 'Start' })).toBeEnabled();

    fireEvent.click(screen.getByRole('checkbox', { name: 'Alpha (2)' }));
    fireEvent.change(screen.getByLabelText('Custom card data:'), {
      target: { value: 'updated deck' },
    });
    expect(store.getState().kwyjibo.selectedTopics).toEqual([getTopicKey(items[0])]);
    expect(handleTextChange).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: 'Start' }));

    await waitFor(() => {
      expect(store.getState().kwyjibo.initializing).toBe(false);
      expect(store.getState().kwyjibo.items.map((item) => item.topic)).toEqual(['Zulu']);
    });
  });

  it('renders identically labeled topics as independently selectable groups', () => {
    const orderedItems = [
      { ...items[0], topic: 'Repeated', topicOrder: 1, id: 0 },
      { ...items[1], topic: 'Repeated', topicOrder: 2, id: 1 },
    ];
    const store = createAppStore('/repeated-topics', {}, orderedItems);

    render(
      <Provider store={store}>
        <Setup customData="" handleTextChange={vi.fn()} />
      </Provider>,
    );

    const topics = screen.getAllByRole('checkbox', { name: 'Repeated' });
    expect(topics).toHaveLength(2);

    fireEvent.click(topics[1]);
    expect(store.getState().kwyjibo.selectedTopics).toHaveLength(1);
    expect(topics[0]).toBeChecked();
    expect(topics[1]).not.toBeChecked();
  });

  it('disables Start only when custom data and available topics are both empty', () => {
    const store = createAppStore('/empty');
    const handleTextChange = vi.fn();
    const { rerender } = render(
      <Provider store={store}>
        <Setup customData="" handleTextChange={handleTextChange} />
      </Provider>,
    );

    expect(screen.getByRole('button', { name: 'Start' })).toBeDisabled();

    rerender(
      <Provider store={store}>
        <Setup customData="A custom deck" handleTextChange={handleTextChange} />
      </Provider>,
    );

    expect(screen.getByRole('button', { name: 'Start' })).toBeEnabled();
  });

  it('hides custom data input and ignores saved custom data when the deck is locked', async () => {
    const store = createAppStore('/locked', { locked: true }, items);
    store.dispatch(setCustomData('Custom question?\nCustom answer.'));
    render(
      <Provider store={store}>
        <Setup customData="Custom question?\nCustom answer." handleTextChange={vi.fn()} />
      </Provider>,
    );

    expect(screen.queryByLabelText('Custom card data:')).not.toBeInTheDocument();
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Start' })).toBeEnabled();
    fireEvent.click(screen.getByRole('button', { name: 'Start' }));

    await waitFor(() => expect(store.getState().kwyjibo.initializing).toBe(false));
    expect(store.getState().kwyjibo.items.map(({ task }) => task)).not.toContain('Custom question?');
    expect(store.getState().kwyjibo.items).toHaveLength(items.length);
  });

  it.each([[[]], [['Alpha']]])('selects every locked topic when restoring selection %j', async (selectedTopics) => {
    const saved = createInitialState('/locked-restored', { locked: true }, items);
    saved.selectedTopics = selectedTopics;
    window.localStorage.setItem(getStorageKey(saved.sourcePath), JSON.stringify(saved));
    const store = createAppStore(saved.sourcePath);

    render(
      <Provider store={store}>
        <Setup customData="" handleTextChange={vi.fn()} />
      </Provider>,
    );

    expect(store.getState().kwyjibo.selectedTopics).toEqual(expect.arrayContaining(['Alpha', 'Zulu']));
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Start' })).toBeEnabled();
    fireEvent.click(screen.getByRole('button', { name: 'Start' }));
    await waitFor(() => expect(store.getState().kwyjibo.initializing).toBe(false));
    expect(store.getState().kwyjibo.items.map(({ task }) => task).sort()).toEqual(items.map(({ task }) => task).sort());
  });

  it('disables Start for a locked deck with no cards', () => {
    const store = createAppStore('/empty-locked', { locked: true }, []);
    render(
      <Provider store={store}>
        <Setup customData="" handleTextChange={vi.fn()} />
      </Provider>,
    );

    expect(screen.getByRole('button', { name: 'Start' })).toBeDisabled();
  });

  it('does not restore default headings for explicitly empty config values', () => {
    const store = createAppStore('/empty-config', { heading: '', intro: '' }, items);
    render(
      <Provider store={store}>
        <Setup customData="" handleTextChange={vi.fn()} />
      </Provider>,
    );

    expect(screen.queryByRole('heading', { name: 'What Do You Want to Work On Today?' })).not.toBeInTheDocument();
  });

  it('loads remote custom data before starting without replacing the user-entered URL', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue({
      ok: true,
      status: 200,
      headers: new Headers({ 'content-type': 'text/plain' }),
      text: async () => '# Remote\n\nQuestion?\nAnswer.',
    } as Response);
    vi.stubGlobal('fetch', fetchMock);

    const store = createAppStore('/remote');
    store.dispatch(setCustomData('https://example.com/remote.k'));
    render(
      <Provider store={store}>
        <Setup customData="https://example.com/remote.k" handleTextChange={vi.fn()} />
      </Provider>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Start' }));

    await waitFor(() => {
      expect(store.getState().kwyjibo.initializing).toBe(false);
    });

    expect(fetchMock).toHaveBeenCalledWith('https://example.com/remote.k');
    expect(store.getState().kwyjibo.customData).toBe('https://example.com/remote.k');
    expect(store.getState().kwyjibo.resolvedCustomData).toContain('Question?');
    expect(screen.getByLabelText('Custom card data:')).toHaveValue('https://example.com/remote.k');
    expect(store.getState().kwyjibo.items[0]).toMatchObject({
      topic: 'Remote',
      task: 'Question?',
      solution: 'Answer.',
    });
  });

  it('parses a remote block separately from surrounding custom data', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue({
      ok: true,
      status: 200,
      headers: new Headers({ 'content-type': 'text/plain' }),
      text: async () => 'Brush and floss your teeth.\nDrink some water.\nEat a healthy meal.',
    } as Response);
    vi.stubGlobal('fetch', fetchMock);

    const store = createAppStore('/remote-mixed');
    store.dispatch(
      setCustomData(
        '# Before\n\nWhat should you do?\nDrink water.\n\nhttps://example.com/remote.k\n\n# After\n\nHow are you?\nGreat.',
      ),
    );
    render(
      <Provider store={store}>
        <Setup
          customData="# Before\n\nWhat should you do?\nDrink water.\n\nhttps://example.com/remote.k\n\n# After\n\nHow are you?\nGreat."
          handleTextChange={vi.fn()}
        />
      </Provider>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Start' }));

    await waitFor(() => {
      expect(store.getState().kwyjibo.initializing).toBe(false);
    });

    expect(store.getState().kwyjibo.customData).toContain('https://example.com/remote.k');
    expect(store.getState().kwyjibo.items.map((item) => item.task)).toEqual(
      expect.arrayContaining([
        'What should you do?',
        'Brush and floss your teeth.',
        'Drink some water.',
        'Eat a healthy meal.',
        'How are you?',
      ]),
    );
    expect(store.getState().kwyjibo.items).not.toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          task: 'Brush and floss your teeth.',
          responses: expect.arrayContaining([expect.objectContaining({ text: 'Drink some water.' })]),
        }),
      ]),
    );
  });
});
