import { ITEM_TYPES } from '../../helpers/constants';
import { isAppState } from './is-app-state';
import type { AppState } from '../types';

describe('isAppState', () => {
  const createState = (): AppState => ({
    sourcePath: '/science',
    configData: { title: 'Science' },
    items: [
      {
        id: 1,
        type: ITEM_TYPES.question,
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
  });

  it('accepts a valid persisted app state', () => {
    expect(isAppState(createState())).toBe(true);
    expect(isAppState({ ...createState(), scrollPositions: { '/science': 12.5 } })).toBe(true);
  });

  it('rejects malformed or inconsistent app state', () => {
    const state = createState();
    expect(isAppState({ ...state, sourcePath: 42 })).toBe(false);
    expect(isAppState({ ...state, customData: 7 })).toBe(false);
    expect(isAppState({ ...state, remainingIds: [2] })).toBe(false);
    expect(isAppState({ ...state, currentId: null, remainingIds: [] })).toBe(true);
    expect(isAppState({ ...state, currentId: 2 })).toBe(false);
    expect(isAppState({ ...state, history: [{ ...state.history[0], response: 7 }] })).toBe(false);
    expect(isAppState({ ...state, scrollPositions: { '/science': 101 } })).toBe(false);
    expect(isAppState({ ...state, scrollPositions: { '/science': '50' } })).toBe(false);
  });
});
