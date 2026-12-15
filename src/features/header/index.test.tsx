import { fireEvent, render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter, useLocation } from 'react-router';
import { LANG } from '../../constants';
import { ITEM_TYPES } from '../../helpers/constants';
import { createAppStore } from '../../store';
import { respond, startDeck } from '../../store/actions';
import { STORAGE_KEY } from '../../store/constants';
import type { TaskItem } from '../../types';
import { DAY_IN_MS } from '../../utils/constants';
import { Header } from './index';

const items: TaskItem[] = [
  { id: 0, type: ITEM_TYPES.choice, topic: 'Zulu', task: 'Question?', solution: 'Answer.', responses: [], rating: 0 },
];

const CurrentPath = () => {
  const { pathname } = useLocation();
  return <output data-testid="current-path">{pathname}</output>;
};

describe('Header', () => {
  beforeEach(() => {
    window.localStorage.clear();
    delete document.documentElement.dataset.theme;
  });

  it.each([
    ['shuffle', true],
    ['list', true],
    ['hunt', true],
    ['quiz', false],
    ['game', false],
    ['book', false],
    ['table', false],
    ['search', false],
  ])('shows the latest rating in %s mode only when allowed', (mode, visible) => {
    const store = createAppStore('/rating', { mode });
    render(
      <MemoryRouter basename="/k" initialEntries={['/k/rating']}>
        <Provider store={store}>
          <Header confirmReset={vi.fn()} confirmingReset={false} lastRating={3} />
        </Provider>
      </MemoryRouter>,
    );

    expect(screen.queryByTitle(`${LANG.ratingMessage} 50%`) !== null).toBe(visible);
  });

  it('shows card counts and calls the reset confirmation handler', () => {
    const store = createAppStore('/test', {}, items);
    store.dispatch(startDeck());
    const confirmReset = vi.fn();

    render(
      <MemoryRouter basename="/k" initialEntries={['/k/test']}>
        <Provider store={store}>
          <Header confirmReset={confirmReset} confirmingReset={false} />
        </Provider>
      </MemoryRouter>,
    );

    expect(screen.getByText('1 card loaded.')).toBeInTheDocument();
    fireEvent.click(screen.getByTitle('Reset'));
    expect(confirmReset).toHaveBeenCalledTimes(1);
  });

  it('updates the document title from the configured title and resets it when absent', () => {
    const store = createAppStore('/title', { title: 'Science' });
    const { unmount } = render(
      <MemoryRouter basename="/k" initialEntries={['/k/title']}>
        <Provider store={store}>
          <Header confirmReset={vi.fn()} confirmingReset={false} />
        </Provider>
      </MemoryRouter>,
    );

    expect(document.title).toBe('Kwyjibo: Science');
    unmount();

    const storeWithoutTitle = createAppStore('/title-without-config');
    render(
      <MemoryRouter basename="/k" initialEntries={['/k/title-without-config']}>
        <Provider store={storeWithoutTitle}>
          <Header confirmReset={vi.fn()} confirmingReset={false} />
        </Provider>
      </MemoryRouter>,
    );

    expect(document.title).toBe('Kwyjibo: title-without-config');
  });

  it.each([
    ['/k/en/h', 'Aide'],
    ['/k/en/m', 'Votre mosaïque'],
    ['/k/en/m:invalid', 'Votre mosaïque'],
    ['/k/en/m:00123456', 'Mosaïque partagée'],
  ])('uses the localized displayed heading for section route %s', (path, expectedTitle) => {
    const store = createAppStore('/en', {
      helpHeading: 'Aide',
      mosaicHeading: 'Votre mosaïque',
      sharedMosaicHeading: 'Mosaïque partagée',
    });
    render(
      <MemoryRouter basename="/k" initialEntries={[path]}>
        <Provider store={store}>
          <Header confirmReset={vi.fn()} confirmingReset={false} />
        </Provider>
      </MemoryRouter>,
    );

    expect(document.title).toBe(`Kwyjibo: ${expectedTitle}`);
  });

  it('toggles and persists the global color theme from the header', () => {
    const store = createAppStore('/test');

    const { unmount } = render(
      <MemoryRouter basename="/k" initialEntries={['/k/test']}>
        <Provider store={store}>
          <Header confirmReset={vi.fn()} confirmingReset={false} />
        </Provider>
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByTitle('Switch to light mode'));

    expect(document.documentElement).toHaveAttribute('data-theme', 'light');
    expect(store.getState().lightMode).toBe(true);
    expect(JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? '{}').lightMode).toBe(true);

    const restoredStore = createAppStore('/test');
    expect(restoredStore.getState().lightMode).toBe(true);

    unmount();
    render(
      <MemoryRouter basename="/k" initialEntries={['/k/test']}>
        <Provider store={restoredStore}>
          <Header confirmReset={vi.fn()} confirmingReset={false} />
        </Provider>
      </MemoryRouter>,
    );
    expect(document.documentElement).toHaveAttribute('data-theme', 'light');

    fireEvent.click(screen.getByTitle('Switch to dark mode'));
    expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
    expect(restoredStore.getState().lightMode).toBe(false);
  });

  it('uses configured header labels with defaults as fallback', () => {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        streakStart: Date.now() - 3 * DAY_IN_MS,
        streakEnd: Date.now(),
      }),
    );
    const store = createAppStore(
      '/custom-header',
      {
        homeMessage: 'Return home',
        mosaicHint: 'Open mosaic',
        streakHint: 'Activity streak',
        lightModeMessage: 'Use {Dark|Light} theme',
        ratingMessage: 'Custom rating:',
        resetButton: 'Restart deck',
      },
      items,
    );
    store.dispatch(startDeck());
    store.dispatch(respond({ rating: 4 }));

    render(
      <MemoryRouter basename="/k" initialEntries={['/k/custom-header']}>
        <Provider store={store}>
          <Header confirmReset={vi.fn()} confirmingReset={false} lastRating={5} />
        </Provider>
      </MemoryRouter>,
    );

    expect(screen.getByRole('link', { name: 'Return home' })).toHaveAttribute('title', 'Return home');
    expect(screen.getByRole('button', { name: 'Open mosaic' })).toBeInTheDocument();
    expect(screen.getByTitle('Use Light theme')).toBeInTheDocument();
    expect(screen.getByTitle('Open mosaic')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Activity streak' })).toBeInTheDocument();
    expect(screen.getByTitle('Custom rating: 100%')).toBeInTheDocument();
    expect(screen.getByTitle('Restart deck')).toBeInTheDocument();
  });

  it('opens the mosaic by replacing existing mosaic path segments', () => {
    const store = createAppStore('/science');

    render(
      <MemoryRouter basename="/k" initialEntries={['/k/science/m:old/dev/m?mode=quick#cards']}>
        <Provider store={store}>
          <Header confirmReset={vi.fn()} confirmingReset={false} />
          <CurrentPath />
        </Provider>
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByTitle(LANG.mosaicHint));

    expect(screen.getByTestId('current-path')).toHaveTextContent('/science/dev/m');
  });

  it('opens activity by replacing other section path segments', () => {
    const activityStore = createAppStore('/activity-history', {}, items);
    activityStore.dispatch(respond({ rating: 4 }));
    const store = createAppStore('/science');
    render(
      <MemoryRouter basename="/k" initialEntries={['/k/science/h/dev/m?mode=quick#cards']}>
        <Provider store={store}>
          <Header confirmReset={vi.fn()} confirmingReset={false} />
          <CurrentPath />
        </Provider>
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByTitle(LANG.streakHint));

    expect(screen.getByTestId('current-path')).toHaveTextContent('/science/dev/a');
  });

  it('shows native language names, keeps language codes as values, and navigates to the selected language', () => {
    const store = createAppStore('/es', { language: 'es' }, items);

    render(
      <MemoryRouter basename="/k" initialEntries={['/k/es']}>
        <Provider store={store}>
          <Header confirmReset={vi.fn()} confirmingReset={false} />
          <CurrentPath />
        </Provider>
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Choose your language' }));

    const languageSelector = screen.getByRole('combobox', { name: 'Choose your language' });
    expect(languageSelector).toHaveValue('es');
    expect(screen.getByRole('option', { name: 'Español' })).toHaveValue('es');
    expect(screen.getByRole('option', { name: 'Français' })).toHaveValue('fr');
    expect(screen.getByRole('option', { name: 'Norsk bokmål' })).toHaveValue('nb');
    expect(screen.getByRole('option', { name: 'Filipino' })).toHaveValue('fil');
    expect(screen.getByRole('option', { name: 'मराठी' })).toHaveValue('mr');
    expect(screen.getByRole('option', { name: 'தமிழ்' })).toHaveValue('ta');
    expect(screen.getByRole('option', { name: 'తెలుగు' })).toHaveValue('te');

    fireEvent.change(languageSelector, { target: { value: 'fr' } });

    expect(screen.getByTestId('current-path')).toHaveTextContent('/fr');

    fireEvent.click(screen.getByRole('button', { name: 'Choose your language' }));
    fireEvent.change(screen.getByRole('combobox', { name: 'Choose your language' }), { target: { value: 'en' } });

    expect(screen.getByTestId('current-path')).toHaveTextContent('/');
  });

  it('lists cached decks by namespace and navigates to entered paths', () => {
    createAppStore('/zeta', { title: 'Zeta deck' });
    createAppStore('/es', { title: 'En español' });
    createAppStore('/es:fitness', { title: 'Fitness español' });
    createAppStore('/de', { title: 'Auf Deutsch' });
    createAppStore('/de:grammar', {});
    const store = createAppStore('/current', { title: 'Current deck' });
    const { container } = render(
      <MemoryRouter basename="/k" initialEntries={['/k/current']}>
        <Provider store={store}>
          <Header confirmReset={vi.fn()} confirmingReset={false} />
          <CurrentPath />
        </Provider>
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Choose a deck to load' }));

    const options = [...container.querySelectorAll<HTMLOptionElement>('datalist option')];
    expect(options.map(({ value }) => value)).toEqual([
      '(Kwyjibo)',
      'current (Current deck)',
      'de (Auf Deutsch)',
      'de:grammar',
      'es (En español)',
      'es:fitness (Fitness español)',
      'zeta (Zeta deck)',
    ]);
    expect(options.every((option) => !option.hasAttribute('label'))).toBe(true);

    fireEvent.change(screen.getByRole('combobox', { name: 'Choose a deck to load' }), {
      target: { value: '/k/ES:Grammar.K' },
    });
    fireEvent.submit(screen.getByRole('combobox', { name: 'Choose a deck to load' }).closest('form')!);

    expect(screen.getByTestId('current-path')).toHaveTextContent('/es:grammar');
  });
});
