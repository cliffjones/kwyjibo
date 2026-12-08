import { fireEvent, renderHook } from '@testing-library/react';
import { type ReactNode } from 'react';
import { Provider } from 'react-redux';
import { createAppStore } from '../store';
import { setScrollPosition } from '../store/actions';
import { getStorageKey } from '../store/helpers/get-storage-key';
import { useScrollPosition } from './use-scroll-position';

describe('useScrollPosition', () => {
  let scrollY: number;
  let documentHeight: number;
  let notifyResize: (() => void) | undefined;
  let originalScrollY: PropertyDescriptor | undefined;
  let originalInnerHeight: PropertyDescriptor | undefined;

  beforeEach(() => {
    window.localStorage.clear();
    scrollY = 0;
    documentHeight = 5300;
    notifyResize = undefined;
    originalScrollY = Object.getOwnPropertyDescriptor(window, 'scrollY');
    originalInnerHeight = Object.getOwnPropertyDescriptor(window, 'innerHeight');
    Object.defineProperty(window, 'scrollY', { configurable: true, get: () => scrollY });
    Object.defineProperty(window, 'innerHeight', { configurable: true, value: 800 });
    vi.spyOn(document.documentElement, 'scrollHeight', 'get').mockImplementation(() => documentHeight);
    vi.spyOn(window, 'scrollTo').mockImplementation((_x, y) => {
      scrollY = y;
    });
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(callback: () => void) {
          notifyResize = callback;
        }
        observe() {}
        disconnect() {}
      },
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    if (originalScrollY) {
      Object.defineProperty(window, 'scrollY', originalScrollY);
    }
    if (originalInnerHeight) {
      Object.defineProperty(window, 'innerHeight', originalInnerHeight);
    }
  });

  const renderScroll = (
    store: ReturnType<typeof createAppStore>,
    initialPath = '/science',
    initialInitializing = true,
  ) =>
    renderHook(({ path, initializing }) => useScrollPosition(path, initializing), {
      initialProps: { path: initialPath, initializing: initialInitializing },
      wrapper: ({ children }: { children: ReactNode }) => <Provider store={store}>{children}</Provider>,
    });

  it('saves a fractional percentage and restores it after reload', () => {
    const store = createAppStore('/science', {}, []);
    const hook = renderScroll(store);
    scrollY = 1200;
    fireEvent.scroll(window);
    fireEvent(window, new Event('pagehide'));
    expect(store.getState().kwyjibo.scrollPositions?.['/science']).toBe((1200 / 4500) * 100);
    expect(JSON.parse(window.localStorage.getItem(getStorageKey('/science')) ?? '{}').scrollPositions['/science']).toBe(
      (1200 / 4500) * 100,
    );
    hook.unmount();

    scrollY = 0;
    const restored = createAppStore('/science', {}, []);
    renderScroll(restored);
    expect(window.scrollTo).toHaveBeenLastCalledWith(0, 1200);
  });

  it.each([
    [400, 0],
    [799, 0],
    [800, 800],
    [1200, 1200],
  ])('restores a saved %ipx position to %ipx', (saved, expected) => {
    const store = createAppStore('/science', {}, []);
    store.dispatch(setScrollPosition({ path: '/science', percentage: (saved / 4500) * 100 }));
    scrollY = 600;
    renderScroll(store);
    expect(scrollY).toBeCloseTo(expected);
  });

  it('keeps a near-top position at the top even if the page grows before reload', () => {
    const store = createAppStore('/science', {}, []);
    const hook = renderScroll(store);
    scrollY = 600;
    fireEvent.scroll(window);
    fireEvent(window, new Event('pagehide'));
    expect(store.getState().kwyjibo.scrollPositions?.['/science']).toBe(0);
    hook.unmount();

    documentHeight = 10800;
    const restored = createAppStore('/science', {}, []);
    renderScroll(restored);
    expect(scrollY).toBe(0);
  });

  it('keeps Help and deck positions separate and flushes pending scroll on navigation', () => {
    const store = createAppStore('/science', {}, []);
    const hook = renderScroll(store);
    scrollY = 1200;
    fireEvent.scroll(window);

    hook.rerender({ path: '/science/h', initializing: true });
    expect(scrollY).toBe(0);
    fireEvent.wheel(window);
    scrollY = 1800;
    fireEvent.scroll(window);

    hook.rerender({ path: '/science', initializing: true });
    expect(scrollY).toBe(1200);
    expect(store.getState().kwyjibo.scrollPositions).toEqual({
      '/science': (1200 / 4500) * 100,
      '/science/h': (1800 / 4500) * 100,
    });
  });

  it('restores again when delayed content changes page height, until the user interacts', () => {
    const store = createAppStore('/science', {}, []);
    store.dispatch(setScrollPosition({ path: '/science', percentage: 30 }));
    documentHeight = 800;
    renderScroll(store);
    documentHeight = 4800;
    notifyResize?.();
    expect(scrollY).toBe(1200);

    fireEvent.wheel(window);
    scrollY = 1500;
    fireEvent.scroll(window);
    documentHeight = 5800;
    notifyResize?.();
    expect(scrollY).toBe(1500);
  });

  it('returns to the top when the setup screen starts a session', () => {
    const store = createAppStore('/science', {}, []);
    store.dispatch(setScrollPosition({ path: '/science', percentage: 40 }));
    scrollY = 1800;
    const hook = renderScroll(store);

    hook.rerender({ path: '/science', initializing: false });

    expect(scrollY).toBe(0);
    expect(store.getState().kwyjibo.scrollPositions?.['/science']).toBe(0);

    notifyResize?.();
    expect(scrollY).toBe(0);
  });

  it('does not reset a restored active session on initial render', () => {
    const store = createAppStore('/science', {}, []);
    store.dispatch(setScrollPosition({ path: '/science', percentage: (1200 / 4500) * 100 }));
    scrollY = 0;

    renderScroll(store, '/science', false);

    expect(scrollY).toBe(1200);
  });
});
