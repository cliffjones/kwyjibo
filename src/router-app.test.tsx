import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { StrictMode } from 'react';
import { useLocation, useNavigate, type NavigateOptions, type To } from 'react-router';
import { ITEM_TYPES } from './helpers/constants';
import { loadItems } from './helpers/load-items';
import { RouterApp } from './router-app';
import { createAppStore } from './store';
import type { DeckConfig, TaskItem } from './types';
import { showAlert } from './ui/message/helpers/show-alert';

vi.mock('./ui/message/helpers/show-alert', () => ({
  showAlert: vi.fn(),
}));

vi.mock('react-router', () => ({
  useLocation: vi.fn(),
  useNavigate: vi.fn(() => vi.fn()),
}));

vi.mock('./helpers/load-items', () => ({
  loadItems: vi.fn(),
}));

const mockedUseLocation = vi.mocked(useLocation);
const mockedUseNavigate = vi.mocked(useNavigate);
const mockedLoadItems = vi.mocked(loadItems);
let mockedNavigate: ReturnType<typeof vi.fn<(to: To | number, options?: NavigateOptions) => void>>;

const items: TaskItem[] = [
  {
    id: 0,
    type: ITEM_TYPES.choice,
    topic: 'Science',
    task: 'What is a cell?',
    solution: 'A basic unit of life.',
    responses: [],
    rating: 0,
  },
];

describe('RouterApp', () => {
  beforeEach(() => {
    mockedLoadItems.mockReset();
    window.localStorage.clear();
    document.documentElement.lang = 'en';
    document.documentElement.dir = 'ltr';
    mockedUseLocation.mockReturnValue({ pathname: '/science' } as ReturnType<typeof useLocation>);
    mockedNavigate = vi.fn();
    mockedUseNavigate.mockReturnValue((to: To | number, options?: NavigateOptions) => mockedNavigate(to, options));
    vi.mocked(showAlert).mockClear();
  });

  afterEach(() => {
    cleanup();
  });

  it('shows loading state before rendering the loaded application', async () => {
    let resolveItems!: (items: [DeckConfig, ...TaskItem[]]) => void;
    mockedLoadItems.mockReturnValue(
      new Promise((resolve) => {
        resolveItems = resolve;
      }),
    );

    render(<RouterApp />);
    expect(screen.getByRole('status')).toHaveTextContent('Loading…');

    resolveItems([{} as DeckConfig, ...items]);
    expect(await screen.findByRole('heading', { name: 'Kwyjibo' })).toBeInTheDocument();
    expect(screen.getByText('What Do You Want to Work On Today?')).toBeInTheDocument();
    expect(mockedLoadItems).toHaveBeenCalledWith('/science', []);
  });

  it('does not duplicate the route load when strict mode replays the effect', async () => {
    createAppStore('/science');
    mockedLoadItems.mockResolvedValue([{}, ...items]);

    render(
      <StrictMode>
        <RouterApp />
      </StrictMode>,
    );

    expect(await screen.findByRole('heading', { name: 'Kwyjibo' })).toBeInTheDocument();
    expect(mockedLoadItems).toHaveBeenCalledTimes(1);
  });

  it('keeps the selected theme when changing decks and opening help', async () => {
    mockedLoadItems.mockResolvedValue([{}, ...items]);
    const { rerender } = render(<RouterApp />);
    fireEvent.click(await screen.findByRole('button', { name: 'Switch to light mode' }));
    expect(document.documentElement).toHaveAttribute('data-theme', 'light');

    mockedUseLocation.mockReturnValue({ pathname: '/math' } as ReturnType<typeof useLocation>);
    rerender(<RouterApp />);
    expect(await screen.findByRole('button', { name: 'Switch to dark mode' })).toBeInTheDocument();
    expect(document.documentElement).toHaveAttribute('data-theme', 'light');

    mockedUseLocation.mockReturnValue({ pathname: '/math/h' } as ReturnType<typeof useLocation>);
    rerender(<RouterApp />);
    expect(screen.getByRole('heading', { name: 'Help' })).toBeVisible();
    expect(screen.getByRole('button', { name: 'Switch to dark mode' })).toBeInTheDocument();
    expect(document.documentElement).toHaveAttribute('data-theme', 'light');
  });

  it('loads the underlying route and preserves task state when help is opened and closed', async () => {
    mockedLoadItems.mockResolvedValue([
      {},
      {
        ...items[0],
        type: ITEM_TYPES.input,
        task: 'Enter the answer.',
        solution: '',
      },
    ]);
    const { rerender } = render(<RouterApp />);
    fireEvent.click(await screen.findByRole('button', { name: 'Start' }));
    fireEvent.change(screen.getByRole('textbox', { name: 'Enter the answer.' }), { target: { value: '42' } });

    mockedUseLocation.mockReturnValue({ pathname: '/science/h/h' } as ReturnType<typeof useLocation>);
    rerender(<RouterApp />);
    expect(screen.getByRole('heading', { name: 'Help' })).toBeVisible();
    expect(screen.queryByRole('textbox', { name: 'Enter the answer.' })).not.toBeInTheDocument();
    expect(mockedLoadItems).toHaveBeenCalledTimes(1);
    expect(mockedLoadItems).toHaveBeenCalledWith('/science', []);

    mockedUseLocation.mockReturnValue({ pathname: '/science' } as ReturnType<typeof useLocation>);
    rerender(<RouterApp />);
    expect(screen.getByRole('textbox', { name: 'Enter the answer.' })).toHaveValue('42');
    expect(mockedLoadItems).toHaveBeenCalledTimes(1);
  });

  it('loads root data when navigating directly to help', async () => {
    mockedUseLocation.mockReturnValue({ pathname: '/h' } as ReturnType<typeof useLocation>);
    mockedLoadItems.mockResolvedValue([{}]);
    render(<RouterApp />);
    expect(await screen.findByRole('heading', { name: 'Help' })).toBeVisible();
    expect(mockedLoadItems).toHaveBeenCalledWith('/', []);
  });

  it.each([
    ['/science/m:old/h', '/science/h', '/science', 'Help'],
    ['/science/h/m', '/science/m', '/science/m', 'Your Mosaic'],
    ['/science/h/m/h', '/science/h', '/science', 'Help'],
  ])('normalizes conflicting section routes, keeping the last section', async (path, normalized, dataPath, heading) => {
    mockedUseLocation.mockReturnValue({ pathname: path } as ReturnType<typeof useLocation>);
    mockedLoadItems.mockResolvedValue([{}]);
    render(<RouterApp />);
    expect(mockedNavigate).toHaveBeenCalledWith({ pathname: normalized }, { replace: true });
    expect(await screen.findByRole('heading', { name: heading })).toBeVisible();
    expect(mockedLoadItems).toHaveBeenCalledWith(dataPath, []);
  });

  it('preserves help while consuming a token', async () => {
    mockedUseLocation.mockReturnValue({ pathname: '/:alpha/h' } as ReturnType<typeof useLocation>);
    mockedLoadItems.mockResolvedValue([{}]);
    const { rerender } = render(<RouterApp />);
    expect(mockedNavigate).toHaveBeenCalledWith({ pathname: '/h' }, { replace: true });
    expect(mockedLoadItems).not.toHaveBeenCalled();

    mockedUseLocation.mockReturnValue({ pathname: '/h' } as ReturnType<typeof useLocation>);
    rerender(<RouterApp />);
    expect(await screen.findByRole('heading', { name: 'Help' })).toBeVisible();
    expect(mockedLoadItems).toHaveBeenCalledWith('/', ['alpha']);
  });

  it('removes token segments from the route and persists non-empty tokens globally', async () => {
    window.localStorage.setItem('kwyjibo', JSON.stringify({ tokens: ['saved'], preference: 'compact' }));
    mockedUseLocation.mockReturnValue({ pathname: '/:alpha/es:help/:/:beta/:alpha' } as ReturnType<typeof useLocation>);
    mockedLoadItems.mockResolvedValue([{}, ...items]);

    const { rerender } = render(<RouterApp />);

    expect(mockedNavigate).toHaveBeenCalledWith({ pathname: '/es:help' }, { replace: true });
    expect(mockedLoadItems).not.toHaveBeenCalled();
    expect(JSON.parse(window.localStorage.getItem('kwyjibo') ?? 'null')).toEqual({
      tokens: ['saved', 'alpha', 'beta'],
      preference: 'compact',
    });

    mockedUseLocation.mockReturnValue({ pathname: '/es:help' } as ReturnType<typeof useLocation>);
    rerender(<RouterApp />);

    expect(await screen.findByRole('heading', { name: 'Kwyjibo' })).toBeInTheDocument();
    expect(mockedLoadItems).toHaveBeenCalledWith('/es:help', ['saved', 'alpha', 'beta']);
    expect(JSON.parse(window.localStorage.getItem('kwyjibo:es:help') ?? 'null').sourcePath).toBe('/es:help');
  });

  it('passes padded Base64URL tokens through from the browser path', async () => {
    const token = 'u_qGpgzlqkxA1sZns1tPNRi8o6XI9ZFqu2PxwCZR60Y=';
    mockedUseLocation.mockReturnValue({ pathname: `/:${token}/test-private` } as ReturnType<typeof useLocation>);
    mockedLoadItems.mockResolvedValue([{}, ...items]);

    const { rerender } = render(<RouterApp />);

    expect(JSON.parse(window.localStorage.getItem('kwyjibo') ?? 'null').tokens).toEqual([token]);
    mockedUseLocation.mockReturnValue({ pathname: '/test-private' } as ReturnType<typeof useLocation>);
    rerender(<RouterApp />);

    expect(await screen.findByRole('heading', { name: 'Kwyjibo' })).toBeInTheDocument();
    expect(mockedLoadItems).toHaveBeenCalledWith('/test-private', [token]);
  });

  it('redirects a token-only route to the root', () => {
    mockedUseLocation.mockReturnValue({ pathname: '/:alpha' } as ReturnType<typeof useLocation>);

    render(<RouterApp />);

    expect(mockedNavigate).toHaveBeenCalledWith({ pathname: '/' }, { replace: true });
    expect(JSON.parse(window.localStorage.getItem('kwyjibo') ?? 'null').tokens).toEqual(['alpha']);
    expect(mockedLoadItems).not.toHaveBeenCalled();
  });

  it('does not treat an equals-prefixed route as a token', async () => {
    mockedUseLocation.mockReturnValue({ pathname: '/=alpha' } as ReturnType<typeof useLocation>);
    mockedLoadItems.mockResolvedValue([{}, ...items]);

    render(<RouterApp />);

    expect(await screen.findByRole('heading', { name: 'Kwyjibo' })).toBeInTheDocument();
    expect(mockedNavigate).not.toHaveBeenCalled();
    expect(mockedLoadItems).toHaveBeenCalledWith('/=alpha', []);
  });

  it('sets the document language from the loaded deck config', async () => {
    mockedLoadItems.mockResolvedValue([{ language: 'fr' }, ...items]);

    render(<RouterApp />);

    expect(await screen.findByRole('heading', { name: 'Kwyjibo' })).toBeInTheDocument();
    expect(document.documentElement.lang).toBe('fr');
    expect(document.documentElement.dir).toBe('ltr');
  });

  it.each(['arb', 'arz', 'fa', 'he', 'pnb', 'ur'])('sets right-to-left document direction for %s', async (language) => {
    mockedLoadItems.mockResolvedValue([{ language }, ...items]);

    render(<RouterApp />);

    expect(await screen.findByRole('heading', { name: 'Kwyjibo' })).toBeInTheDocument();
    expect(document.documentElement.lang).toBe(language);
    expect(document.documentElement.dir).toBe('rtl');
  });

  it('defaults the document language to English when the deck has no language', async () => {
    document.documentElement.lang = 'fr';
    mockedLoadItems.mockResolvedValue([{}, ...items]);

    render(<RouterApp />);

    expect(await screen.findByRole('heading', { name: 'Kwyjibo' })).toBeInTheDocument();
    expect(document.documentElement.lang).toBe('en');
    expect(document.documentElement.dir).toBe('ltr');
  });

  it('renders an alert when cards fail to load', async () => {
    mockedLoadItems.mockRejectedValue(new Error('network failure'));

    render(<RouterApp />);
    expect(await screen.findByRole('alert')).toHaveTextContent('Unable to load cards for this path.');
    expect(showAlert).toHaveBeenCalledWith('Unable to load "/science".   Error: network failure');
  });
});
