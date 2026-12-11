import { ITEM_TYPES } from '../../helpers/constants';
import { showAlert } from '../../ui/message/helpers/show-alert';
import { getStorageKey } from './get-storage-key';
import { persistState } from './persist-state';

vi.mock('../../ui/message/helpers/show-alert', () => ({
  showAlert: vi.fn(),
}));

describe('persistState', () => {
  const createState = () => ({
    sourcePath: '/science',
    deckConfig: {
      title: 'Science',
      homeMessage: 'Home',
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
    },
    items: [
      {
        id: 1,
        type: ITEM_TYPES.flash,
        topic: 'Science',
        task: 'What is a cell?',
        solution: 'A basic unit of life.',
        responses: [],
        rating: 0,
      },
    ],
    customData: '',
    initializing: false,
    startTime: 0,
    ratingTotal: 3,
    ratingCount: 2,
    selectedTopics: ['Science'],
    remainingIds: [1],
    currentId: 1,
    history: [],
    scrollPositions: {},
  });

  beforeEach(() => {
    window.localStorage.clear();
    vi.mocked(showAlert).mockClear();
  });

  it('stores the current state under the route key', () => {
    persistState(createState());

    expect(JSON.parse(window.localStorage.getItem(getStorageKey('/science')) ?? 'null')).toEqual(createState());
  });

  it.each(['/science/h', '/science/m', '/science/m:00123456', '/h/science'])(
    'does not store path-specific state for section path %s',
    (sourcePath) => {
      persistState({ ...createState(), sourcePath });

      expect(window.localStorage.length).toBe(0);
    },
  );

  it('swallows browser storage errors', () => {
    const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('disk full');
    });

    expect(() => persistState(createState())).not.toThrow();
    expect(showAlert).toHaveBeenCalledWith('Unable to save app state.   Error: disk full');

    setItem.mockRestore();
  });

  it('uses configured storage error text', () => {
    const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('disk full');
    });

    persistState({
      ...createState(),
      deckConfig: { unableToSaveAppStateMessage: 'State save failed.' },
    });

    expect(showAlert).toHaveBeenCalledWith('State save failed.   Error: disk full');
    setItem.mockRestore();
  });
});
