import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter, useLocation } from 'react-router';
import { App } from './app';
import { LANG } from './constants';
import { copyMosaicUrl } from './features/mosaic/helpers/copy-mosaic-url';
import { ITEM_TYPES } from './helpers/constants';
import { loadItems } from './helpers/load-items';
import { createAppStore } from './store';
import { respond, setCustomData, setLightMode, startDeck } from './store/actions';
import { Content } from './ui/content';

vi.mock('./helpers/load-items', () => ({
  loadItems: vi.fn(),
  hasRemoteBlock: vi.fn((text: string) => {
    const blocks = text
      .split(/\r?\n\r?\n/)
      .map((block) => block.trim())
      .filter(Boolean);

    return blocks.some((block) => {
      const lines = block
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean);
      return lines.length === 1 && /^https?:\/\//i.test(lines[0]);
    });
  }),
  parseCustomData: vi.fn(async (text: string) => {
    const { parseFileData } = await import('./helpers/parse-file-data');
    return parseFileData(text);
  }),
  resolveRemoteText: vi.fn(async (text: string) => text),
}));

vi.mock('react-chartjs-2', () => ({
  Line: () => <div data-testid="history-chart" />,
}));

vi.mock('./features/mosaic/helpers/copy-mosaic-url', () => ({
  copyMosaicUrl: vi.fn(),
}));

const mockedLoadItems = vi.mocked(loadItems);

const AppAtCurrentPath = () => {
  const { pathname } = useLocation();
  return <App path={pathname} />;
};

const renderApp = (path: string, store: ReturnType<typeof createAppStore>) =>
  render(
    <MemoryRouter basename="/" initialEntries={[path]}>
      <Provider store={store}>
        <AppAtCurrentPath />
      </Provider>
    </MemoryRouter>,
  );

describe('App', () => {
  beforeEach(() => {
    window.localStorage.clear();
    delete document.documentElement.dataset.theme;
  });

  it.each([
    ['line config', '# Topic\n\n{default: "20"} Count?\nAmount: {}'],
    ['JSON', '[{}, {task:"Count?", type:"input", solution:"Amount:", default:"20"}]'],
  ])('prefills an input from a task-level default in %s', (_format, data) => {
    const store = createAppStore('/task-default');
    store.dispatch(setCustomData(data));
    renderApp('/task-default', store);

    fireEvent.click(screen.getByRole('button', { name: LANG.startButton }));
    expect(screen.getByRole('textbox', { name: 'Amount:' })).toHaveValue('20');
  });

  it('uses converted deck and line config values when starting a session', () => {
    const store = createAppStore('/coerced-config');
    store.dispatch(
      setCustomData(
        '{binary: "false", ordered: "true", startButton: 123}\n\n# Topic\n\n{default: 20} Count?\nAmount: {}',
      ),
    );
    renderApp('/coerced-config', store);

    fireEvent.click(screen.getByRole('button', { name: LANG.startButton }));
    expect(store.getState().kwyjibo.deckConfig).toMatchObject({ binary: false, ordered: true, startButton: '123' });
    expect(screen.getByRole('textbox', { name: 'Amount:' })).toHaveValue('20');
    expect(screen.getByTitle(LANG.ratingLabel5)).toBeVisible();
  });

  it('starts a deck, reveals an answer, and advances after a confident rating', () => {
    const store = createAppStore('/test');
    store.dispatch(setCustomData('# Test\n\nQuestion one?\nAnswer one.\n\nQuestion two?\nAnswer two.'));

    renderApp('/test', store);

    fireEvent.click(screen.getByRole('button', { name: 'Start' }));
    expect(screen.getByText(/Question (one|two)\?/)).toBeInTheDocument();
    expect(screen.queryByText('Answer one.')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Reveal' }));
    expect(screen.getByText(/Answer (one|two)\./)).toBeInTheDocument();

    const currentId = store.getState().kwyjibo.currentId;
    const currentItem = store.getState().kwyjibo.items.find((item) => item.id === currentId);
    const solution = currentItem?.solution;
    fireEvent.click(screen.getByTitle('Yes!'));

    expect(store.getState().kwyjibo.remainingIds).toHaveLength(1);
    expect(screen.queryByText(solution ?? '')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reveal' })).toBeInTheDocument();
  });

  it('updates custom deck data from the setup editor', () => {
    const store = createAppStore('/setup-editor');
    renderApp('/setup-editor', store);

    fireEvent.change(screen.getByLabelText(LANG.customDataHeading), {
      target: { value: '# New topic\n\nNew task.' },
    });

    expect(store.getState().kwyjibo.customData).toBe('# New topic\n\nNew task.');
  });

  it('uses the donation message as the accessible name of the footer link', () => {
    const store = createAppStore('/footer-accessibility', { donationMessage: 'Support this project' });
    renderApp('/footer-accessibility', store);

    expect(screen.getByRole('link', { name: 'Support this project' })).toHaveAttribute(
      'href',
      'https://ko-fi.com/cliff',
    );
  });

  it('renders the reset confirmation and dispatches reset when accepted', async () => {
    mockedLoadItems.mockResolvedValue([{}]);
    const store = createAppStore('/test');
    store.dispatch(setCustomData(LANG.customDataPlaceholder));
    store.dispatch(setLightMode(false));
    store.dispatch(startDeck());
    store.dispatch(respond({ rating: 5 }));

    renderApp('/test', store);

    fireEvent.click(screen.getByTitle('Reset'));
    expect(screen.getByText('Really end this session and reset the deck?')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Yes' }));
    expect(await screen.findByText('What Do You Want to Work On Today?')).toBeInTheDocument();
    expect(mockedLoadItems).toHaveBeenCalledWith('/test', []);
    expect(store.getState().lightMode).toBe(false);
    expect(store.getState().kwyjibo.history).toHaveLength(1);
  });

  it('keeps the reset confirmation open when reloading the deck fails', async () => {
    mockedLoadItems.mockRejectedValueOnce(new Error('offline'));
    const store = createAppStore('/reset-error', {}, [
      {
        id: 0,
        type: ITEM_TYPES.flash,
        topic: 'Science',
        task: 'Question?',
        solution: 'Answer.',
        responses: [],
        rating: 0,
      },
    ]);
    store.dispatch(startDeck());

    renderApp('/reset-error', store);

    fireEvent.click(screen.getByTitle('Reset'));
    fireEvent.click(screen.getByRole('button', { name: 'Yes' }));

    await waitFor(() => expect(screen.getByText('Really end this session and reset the deck?')).toBeInTheDocument());
    expect(store.getState().kwyjibo.initializing).toBe(false);
  });

  it('records an entered answer when an input card is rated', () => {
    const store = createAppStore('/input-answer', {}, [
      {
        id: 0,
        type: ITEM_TYPES.input,
        topic: 'Math',
        task: 'Enter the answer.',
        solution: '',
        responses: [],
        rating: 0,
      },
    ]);
    store.dispatch(startDeck());

    renderApp('/input-answer', store);

    const answerInput = screen.getByRole('textbox', { name: 'Enter the answer.' });
    const taskId = answerInput.getAttribute('aria-labelledby');
    expect(taskId).toBeTruthy();
    expect(document.getElementById(taskId ?? '')).toHaveTextContent('Enter the answer.');
    fireEvent.change(answerInput, { target: { value: '42' } });
    fireEvent.click(screen.getByTitle('Pretty much.'));

    expect(store.getState().kwyjibo.history[0]).toMatchObject({
      response: '42',
      rating: 4,
    });

    expect(screen.getByRole('textbox', { name: 'Enter the answer.' })).toHaveValue('');
  });

  it('lists all remaining tasks and removes individually mastered tasks', () => {
    const store = createAppStore('/list', { mode: 'list' }, [
      {
        id: 0,
        type: ITEM_TYPES.simple,
        topic: '',
        task: 'First task.',
        solution: '',
        responses: [],
        rating: 0,
      },
      {
        id: 1,
        type: ITEM_TYPES.simple,
        topic: '',
        task: 'Second task.',
        solution: '',
        responses: [],
        rating: 0,
      },
    ]);
    store.dispatch(startDeck());
    renderApp('/list', store);

    expect(screen.getByText('First task.')).toBeVisible();
    expect(screen.getByText('Second task.')).toBeVisible();

    const firstTask = screen.getByText('First task.').closest('.task');
    fireEvent.click(within(firstTask as HTMLElement).getByRole('button', { name: 'Yes!' }));

    expect(screen.queryByText('First task.')).not.toBeInTheDocument();
    expect(screen.getByText('Second task.')).toBeVisible();
    expect(store.getState().kwyjibo.remainingIds).toEqual([1]);
    expect(store.getState().kwyjibo.history).toHaveLength(1);
    expect(store.getState().kwyjibo.history[0]).toMatchObject({ task: 'First task.', rating: 5 });
  });

  it('keeps non-mastered tasks in list mode while updating their ratings', () => {
    const store = createAppStore('/list-rating', { mode: 'list' }, [
      {
        id: 0,
        type: ITEM_TYPES.simple,
        topic: '',
        task: 'First task.',
        solution: '',
        responses: [],
        rating: 0,
      },
      {
        id: 1,
        type: ITEM_TYPES.simple,
        topic: '',
        task: 'Second task.',
        solution: '',
        responses: [],
        rating: 0,
      },
    ]);
    store.dispatch(startDeck());
    renderApp('/list-rating', store);

    const firstTask = screen.getByText('First task.').closest('.task');
    fireEvent.click(within(firstTask as HTMLElement).getByRole('button', { name: 'Pretty much.' }));

    expect(screen.getByText('First task.')).toBeVisible();
    expect(screen.getByText('Second task.')).toBeVisible();
    expect(store.getState().kwyjibo.items.find(({ task }) => task === 'First task.')?.rating).toBe(4);
    expect(store.getState().kwyjibo.remainingIds).toEqual([0, 1]);
  });

  it('renders table cards by topic and resets immediately from the header', async () => {
    const store = createAppStore('/table', { mode: 'table' }, [
      {
        id: 0,
        type: ITEM_TYPES.flash,
        topic: 'First topic',
        topicOrder: 1,
        task: 'First question.',
        solution: 'First answer.',
        responses: [],
        rating: 0,
      },
      {
        id: 1,
        type: ITEM_TYPES.choice,
        topic: 'First topic',
        topicOrder: 1,
        task: 'Second question.',
        solution: '',
        responses: [
          { text: 'Incorrect', value: 1, order: 0 },
          { text: 'Correct', value: 5, order: 1 },
        ],
        rating: 0,
      },
      {
        id: 2,
        type: ITEM_TYPES.simple,
        topic: 'Second topic',
        topicOrder: 2,
        task: 'Second topic task.',
        solution: '',
        responses: [],
        rating: 0,
      },
    ]);
    store.dispatch(startDeck());
    mockedLoadItems.mockResolvedValue([{ mode: 'table' }]);
    renderApp('/table', store);

    const tables = screen.getAllByRole('table');
    expect(tables).toHaveLength(2);
    expect(within(tables[0]).getAllByRole('row')).toHaveLength(2);
    expect(within(tables[0]).getByText('First answer.')).toBeInTheDocument();
    expect(within(tables[0]).getByText('Correct')).toBeInTheDocument();
    expect(within(tables[1]).getAllByRole('row')).toHaveLength(1);
    expect(screen.queryByTitle('Pretty much.')).not.toBeInTheDocument();

    expect(screen.queryByRole('button', { name: 'Close table' })).not.toBeInTheDocument();
    fireEvent.click(screen.getByTitle('Reset'));
    expect(screen.queryByText('Really end this session and reset the deck?')).not.toBeInTheDocument();
    expect(mockedLoadItems).toHaveBeenCalled();
    await waitFor(() => expect(store.getState().kwyjibo.initializing).toBe(true));
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'What Do You Want to Work On Today?' })).toBeInTheDocument();
    expect(store.getState().kwyjibo.history).toHaveLength(0);
  });

  it('filters search rows across their content and hides empty tables', () => {
    const store = createAppStore('/search', { mode: 'search' }, [
      {
        id: 0,
        type: ITEM_TYPES.flash,
        topic: 'Science',
        topicOrder: 1,
        task: 'First question?',
        solution: 'Café answer.',
        responses: [],
        rating: 0,
      },
      {
        id: 1,
        type: ITEM_TYPES.choice,
        topic: 'Science',
        topicOrder: 1,
        task: 'Second question?',
        solution: '',
        responses: [
          { text: 'Incorrect', value: 1, order: 0 },
          { text: 'Correct response', value: 5, order: 1 },
        ],
        rating: 0,
      },
      {
        id: 2,
        type: ITEM_TYPES.simple,
        topic: 'Other',
        topicOrder: 2,
        task: 'Unrelated task.',
        solution: '',
        responses: [],
        rating: 0,
      },
    ]);
    store.dispatch(startDeck());
    renderApp('/search', store);

    const search = screen.getByRole('textbox', { name: LANG.searchLabel });
    expect(screen.queryByRole('table')).not.toBeInTheDocument();

    fireEvent.change(search, { target: { value: '-- ?!' } });
    expect(screen.queryByRole('table')).not.toBeInTheDocument();

    fireEvent.change(search, { target: { value: 'CAFE-answer' } });

    expect(screen.getByText('First question?')).toBeInTheDocument();
    expect(screen.queryByText('Second question?')).not.toBeInTheDocument();
    expect(screen.queryByText('Unrelated task.')).not.toBeInTheDocument();
    expect(screen.getAllByRole('table')).toHaveLength(1);

    fireEvent.change(search, { target: { value: 'correctresponse' } });

    expect(screen.queryByText('First question?')).not.toBeInTheDocument();
    expect(screen.getByText('Second question?')).toBeInTheDocument();
    expect(screen.getAllByRole('table')).toHaveLength(1);

    fireEvent.change(search, { target: { value: 'incorrect' } });

    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });

  it('resets search mode immediately from the header', async () => {
    mockedLoadItems.mockResolvedValue([{ mode: 'search' }]);
    const store = createAppStore('/search-reset', { mode: 'search' }, [
      {
        id: 0,
        type: ITEM_TYPES.simple,
        topic: '',
        task: 'Searchable task.',
        solution: '',
        responses: [],
        rating: 0,
      },
    ]);
    store.dispatch(startDeck());
    renderApp('/search-reset', store);

    fireEvent.click(screen.getByTitle('Reset'));

    expect(screen.queryByText('Really end this session and reset the deck?')).not.toBeInTheDocument();
    expect(mockedLoadItems).toHaveBeenCalled();
    await waitFor(() => expect(store.getState().kwyjibo.initializing).toBe(true));
  });

  it('ends a game when Done is pressed on a card without choices', () => {
    const store = createAppStore('/game', { mode: 'game' }, [
      {
        id: 0,
        type: ITEM_TYPES.simple,
        topic: 'Alpha',
        task: 'First task.',
        solution: '',
        responses: [],
        rating: 0,
      },
      {
        id: 1,
        type: ITEM_TYPES.simple,
        topic: 'Beta',
        task: 'Second task.',
        solution: '',
        responses: [],
        rating: 0,
        order: 0,
      },
    ]);
    store.dispatch(startDeck());
    renderApp('/game', store);

    expect(screen.getByText('First task.')).toBeVisible();
    expect(screen.queryByText('Second task.')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Done' }));
    expect(screen.queryByText('First task.')).not.toBeInTheDocument();
    expect(screen.queryByText('Second task.')).not.toBeInTheDocument();
    expect(store.getState().kwyjibo.currentId).toBeNull();
    expect(store.getState().kwyjibo.remainingIds).toEqual([]);
    expect(screen.getByText(/You completed around 1 page over/)).toBeVisible();
  });

  it('revisits a previous game choice through a response link', () => {
    const store = createAppStore('/game-links', { mode: 'game' });
    store.dispatch(
      setCustomData(
        "# Story\n\n{key:'start'} Wake up.\n{link:'explore'} Look around.\n{link:'shout'} Shout.\n\n" +
          "{key:'explore'} The end.\n\n{key:'shout'} No response.\n{link:'explore'} Explore.\n{link:'start'} Sleep.",
      ),
    );
    renderApp('/game-links', store);

    fireEvent.click(screen.getByRole('button', { name: 'Start' }));
    fireEvent.click(screen.getByRole('button', { name: 'Shout.' }));
    expect(screen.getByText('No response.')).toBeVisible();
    fireEvent.click(screen.getByRole('button', { name: 'Sleep.' }));
    expect(screen.getByText('Wake up.')).toBeVisible();
    fireEvent.click(screen.getByRole('button', { name: 'Look around.' }));
    expect(screen.getByText('The end.')).toBeVisible();
    expect(store.getState().kwyjibo.remainingIds).toHaveLength(3);
    fireEvent.click(screen.getByRole('button', { name: 'Done' }));
    expect(screen.getByText(/You completed around 1 page over/)).toBeVisible();
    expect(store.getState().kwyjibo.currentId).toBeNull();
  });

  it('starts a locked topicless game on the first card in the deck', () => {
    const randomSpy = vi.spyOn(Math, 'random').mockReturnValue(0);
    try {
      const store = createAppStore('/topicless-game', { mode: 'game', locked: true }, [
        {
          id: 0,
          type: ITEM_TYPES.choice,
          topic: '',
          task: 'First',
          key: 'start',
          solution: '',
          responses: [{ text: 'Go', value: 5, order: 0, link: 'next' }],
          rating: 0,
        },
        {
          id: 1,
          type: ITEM_TYPES.simple,
          topic: '',
          task: 'Second',
          key: 'next',
          solution: '',
          responses: [],
          rating: 0,
        },
        { id: 2, type: ITEM_TYPES.simple, topic: '', task: 'Third', solution: '', responses: [], rating: 0 },
      ]);
      store.dispatch(startDeck());
      renderApp('/topicless-game', store);

      expect(screen.getByText('First')).toBeVisible();
      expect(
        store
          .getState()
          .kwyjibo.items.filter(({ order }) => order === -1)
          .map(({ task }) => task),
      ).toEqual(['First']);
      fireEvent.click(screen.getByRole('button', { name: 'Go' }));
      expect(screen.getByText('Second')).toBeVisible();
    } finally {
      randomSpy.mockRestore();
    }
  });

  it('follows the first matching game key in shuffled order, even in another topic', () => {
    const randomSpy = vi.spyOn(Math, 'random').mockReturnValue(0);
    try {
      const store = createAppStore('/multiple-games', { mode: 'game' });
      store.dispatch(
        setCustomData(
          '# Alpha\n\n{key:start} Alpha start\n{link:next} Alpha next\n{link:end} Alpha end\n\n' +
            '{key:next} Alpha destination\n\n' +
            '# Zulu\n\n{key:start} Zulu start\n{link:next} Zulu next\n{link:end} Zulu end\n\n' +
            '{key:next} Zulu destination',
        ),
      );
      renderApp('/multiple-games', store);

      fireEvent.click(screen.getByRole('button', { name: LANG.startButton }));
      expect(screen.getByText('Zulu start')).toBeVisible();
      fireEvent.click(screen.getByRole('button', { name: 'Zulu next' }));
      expect(screen.getByText('Alpha destination')).toBeVisible();
      expect(screen.queryByText('Zulu destination')).not.toBeInTheDocument();
    } finally {
      randomSpy.mockRestore();
    }
  });

  it('preserves an entered answer when reset confirmation is cancelled', () => {
    const store = createAppStore('/input-reset', {}, [
      {
        id: 0,
        type: ITEM_TYPES.input,
        topic: 'Math',
        task: 'Enter the answer.',
        solution: '',
        responses: [],
        rating: 0,
      },
    ]);
    store.dispatch(startDeck());
    renderApp('/input-reset', store);

    fireEvent.change(screen.getByRole('textbox', { name: 'Enter the answer.' }), { target: { value: '42' } });
    fireEvent.click(screen.getByTitle('Reset'));
    fireEvent.click(screen.getByRole('button', { name: 'No' }));
    expect(screen.getByRole('textbox', { name: 'Enter the answer.' })).toHaveValue('42');
  });

  it('records the selected quiz response in rating history', () => {
    const store = createAppStore('/quiz', { mode: 'quiz' });
    store.dispatch(setCustomData('# Science\n\nWhich answer?\nCorrect\nIncorrect'));

    renderApp('/quiz', store);

    fireEvent.click(screen.getByRole('button', { name: 'Start' }));
    fireEvent.click(screen.getByRole('button', { name: 'Incorrect' }));

    expect(store.getState().kwyjibo.history[0]).toMatchObject({
      type: ITEM_TYPES.choice,
      topic: 'Science',
      task: 'Which answer?',
      response: 'Incorrect',
      rating: 1,
    });
  });

  it('waits for continue before rating an incorrect shuffle choice', () => {
    const store = createAppStore('/shuffle-choice', { mode: 'shuffle' }, [
      {
        id: 0,
        type: ITEM_TYPES.choice,
        topic: 'Science',
        task: 'Which answer?',
        solution: '',
        responses: [
          { text: 'Correct', value: 5, order: 0 },
          { text: 'Incorrect', value: 1, order: 1 },
        ],
        rating: 0,
      },
    ]);
    store.dispatch(startDeck());
    renderApp('/shuffle-choice', store);

    fireEvent.click(screen.getByRole('button', { name: 'Incorrect' }));

    expect(store.getState().kwyjibo.history).toHaveLength(0);
    expect(screen.queryByRole('button', { name: 'Incorrect' })).not.toBeInTheDocument();
    expect(screen.getByText('Correct')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: LANG.continueButton }));

    expect(store.getState().kwyjibo.history[0]).toMatchObject({
      type: ITEM_TYPES.choice,
      task: 'Which answer?',
      response: 'Incorrect',
      rating: 1,
    });
  });

  it('renders History as a separate card under main when history entries exist', async () => {
    const items = [
      {
        id: 0,
        type: ITEM_TYPES.flash,
        topic: 'Science',
        task: 'Question?',
        solution: 'Answer.',
        responses: [],
        rating: 0,
      },
    ];
    const store = createAppStore('/history', {}, items);
    renderApp('/history', store);

    const main = screen.getByRole('main');
    const setupHeading = within(main).getByRole('heading', { name: LANG.heading });
    expect(within(main).queryByRole('heading', { name: 'Your Activity' })).not.toBeInTheDocument();

    act(() => {
      store.dispatch(respond({ rating: 4 }));
    });

    const historyHeading = await within(main).findByRole('heading', { name: 'Your Activity' });
    expect(within(main).getByTestId('history-chart')).toBeInTheDocument();
    expect(historyHeading.closest('.card')).not.toBe(setupHeading.closest('.card'));
  });

  it('cancels the reset confirmation without reloading the deck', () => {
    const store = createAppStore('/test');
    store.dispatch(setCustomData('# Test\n\nQuestion one?\nAnswer one.'));
    store.dispatch(startDeck());

    renderApp('/test', store);

    fireEvent.click(screen.getByRole('button', { name: 'Reveal' }));
    fireEvent.click(screen.getByTitle('Reset'));
    expect(screen.getByText('Really end this session and reset the deck?')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'No' }));
    expect(screen.queryByText('Really end this session and reset the deck?')).not.toBeInTheDocument();
    expect(screen.getByText('Question one?')).toBeInTheDocument();
    expect(screen.getByText('Answer one.')).toBeInTheDocument();
  });

  it('shows the mastery summary when all items have been rated', () => {
    const store = createAppStore('/test');
    store.dispatch(setCustomData('# Test\n\nQuestion one?\nAnswer one.\n\nQuestion two?\nAnswer two.'));
    store.dispatch(startDeck());

    renderApp('/test', store);

    fireEvent.click(screen.getByRole('button', { name: 'Reveal' }));
    fireEvent.click(screen.getByTitle('Yes!'));
    fireEvent.click(screen.getByRole('button', { name: 'Reveal' }));
    fireEvent.click(screen.getByTitle('Yes!'));

    expect(screen.getByText(/You completed 2 cards with 100% accuracy over .*seconds\./)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reset' })).toBeInTheDocument();
  });

  it('uses configured quiz, confirmation, and results text', () => {
    const store = createAppStore('/custom-messages', {
      revealButton: 'Show answer',
      resetButton: 'Restart quiz',
      yesButton: 'Confirm',
      noButton: 'Keep studying',
      ratingPrompt: 'How did you do?',
      ratingLabel5: 'Excellent',
      resultsMessage: 'Completed {} cards with {}% accuracy in {}.',
    });
    store.dispatch(setCustomData('# Test\n\nQuestion?\nAnswer.'));

    renderApp('/custom-messages', store);

    fireEvent.click(screen.getByRole('button', { name: 'Start' }));
    fireEvent.click(screen.getByTitle('Restart quiz'));
    expect(screen.getByRole('button', { name: 'Confirm' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Keep studying' }));

    fireEvent.click(screen.getByRole('button', { name: 'Show answer' }));
    expect(screen.getByText('How did you do?')).toBeInTheDocument();
    fireEvent.click(screen.getByTitle('Excellent'));

    expect(screen.getByText(/Completed 1 cards with 100% accuracy in .*seconds\./)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Restart quiz' })).toBeInTheDocument();
  });

  it('opens help with configured content and restores the current task on close', () => {
    const store = createAppStore(
      '/help-test',
      {
        helpMessage: 'Open help',
        helpHeading: 'Guide',
        helpCloseHint: 'Close guide',
        help: 'Read this.',
      },
      [
        {
          id: 0,
          type: ITEM_TYPES.input,
          topic: 'Math',
          task: 'Enter the answer.',
          solution: '',
          responses: [],
          rating: 0,
        },
      ],
    );
    store.dispatch(startDeck());
    renderApp('/help-test', store);

    fireEvent.change(screen.getByRole('textbox', { name: 'Enter the answer.' }), { target: { value: '42' } });
    fireEvent.click(screen.getByRole('button', { name: 'Open help' }));
    expect(screen.getByRole('main')).toHaveAttribute('data-path', '/help-test/h');
    expect(screen.getByRole('heading', { name: 'Guide' })).toBeVisible();
    expect(screen.getByText('Read this.')).toBeVisible();
    expect(screen.queryByRole('textbox', { name: 'Enter the answer.' })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Close guide' }));
    expect(screen.getByRole('main')).toHaveAttribute('data-path', '/help-test');
    expect(screen.getByRole('textbox', { name: 'Enter the answer.' })).toHaveValue('42');
  });

  it('renders the default help guide when localized config has no help text', () => {
    const store = createAppStore('/es', { language: 'es', helpHeading: 'Ayuda' });
    renderApp('/es/h', store);

    const heading = screen.getByRole('heading', { name: 'Ayuda' });
    expect(heading).toBeVisible();
    const helpContent = heading.closest('.card')?.querySelector('.content');
    const { container } = render(<Content text={LANG.help} />);

    expect(helpContent).toBeVisible();
    expect(helpContent?.textContent).toBe(container.firstElementChild?.textContent);
  });

  it('switches from a shared mosaic to help and closes back to the deck', () => {
    const store = createAppStore('/science');
    renderApp('/science/m:00123456', store);

    expect(screen.getByRole('heading', { name: LANG.sharedMosaicHeading })).toBeVisible();
    fireEvent.click(screen.getByRole('button', { name: LANG.helpMessage }));
    expect(screen.getByRole('main')).toHaveAttribute('data-path', '/science/h');
    expect(screen.getByRole('heading', { name: LANG.helpHeading })).toBeVisible();
    fireEvent.click(screen.getByRole('button', { name: LANG.helpCloseHint }));
    expect(screen.getByRole('main')).toHaveAttribute('data-path', '/science');
    expect(screen.getByRole('heading', { name: LANG.heading })).toBeVisible();
  });

  it('switches from help to the mosaic and closes back to the deck', () => {
    const store = createAppStore('/science');
    renderApp('/science/h', store);

    fireEvent.click(screen.getByRole('button', { name: LANG.mosaicHint }));
    expect(screen.getByRole('main')).toHaveAttribute('data-path', '/science/m');
    expect(screen.getByRole('heading', { name: LANG.mosaicHeading })).toBeVisible();
    expect(screen.queryByRole('heading', { name: LANG.helpHeading })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: LANG.mosaicCloseHint }));
    expect(screen.getByRole('main')).toHaveAttribute('data-path', '/science');
    expect(screen.getByRole('heading', { name: LANG.heading })).toBeVisible();
  });

  it('shows activity in isolation and closes back to the deck', async () => {
    const otherStore = createAppStore('/other-activity', {}, [{
      id: 0,
      type: ITEM_TYPES.simple,
      topic: '',
      task: 'Do it',
      solution: '',
      responses: [],
      rating: 0,
    }]);
    otherStore.dispatch(respond({ rating: 4 }));
    const store = createAppStore('/activity-mode', {
      streakHint: 'Open activity',
      closeHint: 'Close activity',
      historyHeading: 'Your history',
    });
    renderApp('/activity-mode', store);

    fireEvent.click(screen.getByRole('button', { name: 'Open activity' }));
    expect(screen.getByRole('main')).toHaveAttribute('data-path', '/activity-mode/a');
    expect(await screen.findByRole('heading', { name: 'Your history' })).toBeVisible();
    expect(screen.queryByRole('heading', { name: LANG.heading })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Close activity' }));
    expect(screen.getByRole('main')).toHaveAttribute('data-path', '/activity-mode');
    expect(screen.getByRole('heading', { name: LANG.heading })).toBeVisible();
  });

  it('uses configured mosaic text', () => {
    const store = createAppStore('/mosaic-text', {
      mosaicHeading: 'Custom mosaic',
      sharedMosaicHeading: 'Friend mosaic',
      mosaicShareHint: 'Share this mosaic',
      mosaicCloseHint: 'Leave mosaic',
      mosaicIntro: 'Complete an activity to paint.',
    });

    renderApp('/mosaic-text/m:00123456', store);

    expect(screen.getByRole('heading', { name: 'Custom mosaic' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Friend mosaic' })).toBeInTheDocument();
    expect(screen.getAllByTitle('Leave mosaic')).toHaveLength(2);
    expect(screen.getByTitle('Share this mosaic')).toBeInTheDocument();
    expect(screen.getByText('Complete an activity to paint.')).toBeInTheDocument();
  });

  it('closes mosaic mode from the shared mosaic card', () => {
    const store = createAppStore('/shared-close');
    renderApp('/shared-close/m:00123456', store);

    fireEvent.click(screen.getAllByTitle(LANG.mosaicCloseHint)[0]);

    expect(screen.getByRole('heading', { name: LANG.heading })).toBeInTheDocument();
  });

  it('closes mosaic mode from the editable mosaic card', () => {
    const store = createAppStore('/mosaic-close');
    renderApp('/mosaic-close/m', store);

    fireEvent.click(screen.getByTitle(LANG.mosaicCloseHint));

    expect(screen.getByRole('heading', { name: LANG.heading })).toBeInTheDocument();
  });

  it('keeps mosaic mode open after copying a link', async () => {
    vi.mocked(copyMosaicUrl).mockResolvedValueOnce(undefined);
    const store = createAppStore('/mosaic-copy-error');

    renderApp('/mosaic-copy-error/m', store);

    fireEvent.click(screen.getByTitle(LANG.mosaicShareHint));

    await waitFor(() => expect(copyMosaicUrl).toHaveBeenCalled());
    expect(screen.getByRole('heading', { name: LANG.mosaicHeading })).toBeInTheDocument();
  });
});
