import { useLayoutEffect, useRef } from 'react';
import { useStore } from 'react-redux';
import { SCROLL_RESTORE_THRESHOLD } from '../constants';
import type { AppStore } from '../store';
import { setScrollPosition } from '../store/actions';

const useAppStore = useStore.withTypes<AppStore>();

export const useScrollPosition = (path: string, initializing: boolean) => {
  const store = useAppStore();
  const previousView = useRef({ path, initializing });
  const resetScroll = useRef(false);

  useLayoutEffect(() => {
    const savedPercentage = store.getState().kwyjibo.scrollPositions?.[path] ?? 0;
    const previousRestoration = window.history.scrollRestoration;
    window.history.scrollRestoration = 'manual';
    let expectedScroll: number | null = null;
    let pendingPercentage: number | null = null;
    let frame: number | null = null;
    let restoring = true;

    const scrollableHeight = () => Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    const restore = () => {
      if (!restoring) {
        return;
      }
      const position = scrollableHeight() * savedPercentage / 100;
      const target = resetScroll.current || position < SCROLL_RESTORE_THRESHOLD ? 0 : position;
      if (Math.abs(window.scrollY - target) >= 1) {
        expectedScroll = target;
        window.scrollTo(0, target);
      }
    };

    const flush = () => {
      if (frame != null) {
        cancelAnimationFrame(frame);
        frame = null;
      }
      if (pendingPercentage != null) {
        store.dispatch(setScrollPosition({ path, percentage: pendingPercentage }));
        pendingPercentage = null;
      }
    };
    const onScroll = () => {
      if (expectedScroll != null && Math.abs(window.scrollY - expectedScroll) < 1) {
        expectedScroll = null;
        return;
      }
      stopRestoring();
      const height = scrollableHeight();
      if (!height) {
        return;
      }
      pendingPercentage = window.scrollY < SCROLL_RESTORE_THRESHOLD
        ? 0
        : Math.min(100, window.scrollY / height * 100);
      if (frame == null) {
        frame = requestAnimationFrame(flush);
      }
    };
    const stopRestoring = () => {
      restoring = false;
      expectedScroll = null;
      observer?.disconnect();
    };

    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(restore);
    observer?.observe(document.documentElement);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', restore);
    window.addEventListener('wheel', stopRestoring, { passive: true });
    window.addEventListener('touchstart', stopRestoring, { passive: true });
    window.addEventListener('pointerdown', stopRestoring, { passive: true });
    window.addEventListener('keydown', stopRestoring);
    window.addEventListener('pagehide', flush);
    restore();

    return () => {
      observer?.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', restore);
      window.removeEventListener('wheel', stopRestoring);
      window.removeEventListener('touchstart', stopRestoring);
      window.removeEventListener('pointerdown', stopRestoring);
      window.removeEventListener('keydown', stopRestoring);
      window.removeEventListener('pagehide', flush);
      flush();
      resetScroll.current = false;
      window.history.scrollRestoration = previousRestoration;
    };
  }, [path, store]);

  useLayoutEffect(() => {
    const previous = previousView.current;
    if (previous.path === path && previous.initializing && !initializing) {
      resetScroll.current = true;
      window.scrollTo(0, 0);
      store.dispatch(setScrollPosition({ path, percentage: 0 }));
    }
    previousView.current = { path, initializing };
  }, [initializing, path, store]);
};
