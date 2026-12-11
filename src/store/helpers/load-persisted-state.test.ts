import { ITEM_TYPES } from '../../helpers/constants';
import { getStorageKey } from './get-storage-key';
import { loadPersistedState } from './load-persisted-state';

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
      rating: 0,
    },
  ],
  customData: '',
  lightMode: true,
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

describe('loadPersistedState', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('returns null when there is no saved state for that route', () => {
    expect(loadPersistedState('/math')).toBeNull();
  });

  it('loads a valid saved state for the route', () => {
    const state = createState();
    window.localStorage.setItem(getStorageKey('/science'), JSON.stringify(state));

    expect(loadPersistedState('/science')).toEqual(state);
  });

  it.each(['/science/h', '/science/m', '/science/m:00123456', '/h/science'])(
    'does not load path-specific state for section path %s',
    (sourcePath) => {
      window.localStorage.setItem(getStorageKey(sourcePath), JSON.stringify({ ...createState(), sourcePath }));

      expect(loadPersistedState(sourcePath)).toBeNull();
    },
  );

  it('ignores invalid payloads', () => {
    window.localStorage.setItem(getStorageKey('/science'), '{bad json');
    expect(loadPersistedState('/science')).toBeNull();

    window.localStorage.setItem(getStorageKey('/science'), JSON.stringify({ sourcePath: '/science', bad: true }));
    expect(loadPersistedState('/science')).toBeNull();
  });
});
