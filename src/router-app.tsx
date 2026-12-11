import { useEffect, useRef, useState } from 'react';
import { Provider } from 'react-redux';
import { useLocation, useNavigate } from 'react-router';
import { App } from './app';
import { DEFAULT_LANG, LANG, PLACEHOLDER_PATTERN, RTL_LANGS } from './constants';
import { K_DELIMS } from './helpers/constants';
import { getSectionType } from './helpers/get-section-path';
import { loadItems } from './helpers/load-items';
import { normalizeDeckPath } from './helpers/normalize-deck-path';
import { normalizeSectionPath } from './helpers/normalize-section-path';
import { createAppStore, type AppStore } from './store';
import { loadTokens } from './store/helpers/load-tokens';
import { saveTokens } from './store/helpers/save-tokens';
import type { DeckConfig, TaskItem } from './types';
import { showAlert } from './ui/message/helpers/show-alert';

type RouteLoad = { path: string; store: AppStore } | { path: string; error: Error };

export const RouterApp = () => {
  const { pathname: path } = useLocation();
  const navigate = useNavigate();
  const sectionPath = normalizeSectionPath(normalizeDeckPath(path));
  const dataPath =
    sectionPath
      .split('/')
      .filter((segment) => !getSectionType(segment))
      .join('/') || '/';
  const [routeLoad, setRouteLoad] = useState<RouteLoad | null>(null);
  const pendingLoad = useRef<{ key: string; promise: Promise<[DeckConfig, ...TaskItem[]]> } | null>(null);

  useEffect(() => {
    const routeTokens: string[] = [];
    const tokenlessPath =
      sectionPath
        .split('/')
        .filter((segment) => {
          if (!segment.startsWith(K_DELIMS.namespace)) {
            return true;
          }

          const token = segment.slice(K_DELIMS.namespace.length);
          if (token) {
            routeTokens.push(token);
          }
          return false;
        })
        .join('/') || '/';
    if (path !== tokenlessPath) {
      if (routeTokens.length) {
        saveTokens([...new Set([...loadTokens(), ...routeTokens])]);
      }
      navigate({ pathname: tokenlessPath }, { replace: true });
    }
  }, [navigate, path, sectionPath]);

  useEffect(() => {
    let canceled = false;
    if (dataPath.split('/').some((segment) => segment.startsWith(K_DELIMS.namespace))) {
      return () => {
        canceled = true;
      };
    }

    const tokens = loadTokens();

    // Reuse an in-flight load when strict mode replays this effect.
    const key = JSON.stringify([dataPath, tokens]);
    if (pendingLoad.current?.key !== key) {
      pendingLoad.current = { key, promise: loadItems(dataPath, tokens) };
    }
    const request = pendingLoad.current;

    void request.promise
      .then((data) => {
        // A route change makes this request stale, so don't replace the active route with this result.
        if (!canceled) {
          const [deckConfig, ...items] = data;
          const language = deckConfig.language ?? DEFAULT_LANG;
          document.documentElement.lang = language;
          document.documentElement.dir = RTL_LANGS.includes(language) ? 'rtl' : 'ltr';
          setRouteLoad({ path: dataPath, store: createAppStore(dataPath, deckConfig, items, tokens) });
        }
      })
      .catch((error: unknown) => {
        if (!canceled) {
          const message = LANG.unableToLoadMessage.replace(PLACEHOLDER_PATTERN, `"${dataPath}"`);
          showAlert(`${message}   ${error}`);
          setRouteLoad({
            path: dataPath,
            error: error instanceof Error ? error : new Error(String(error)),
          });
        }
      })
      .finally(() => {
        if (pendingLoad.current === request) {
          pendingLoad.current = null;
        }
      });

    return () => {
      canceled = true;
    };
  }, [dataPath]);

  if (!routeLoad || routeLoad.path !== dataPath) {
    return <div role="status">{LANG.loadingMessage}</div>;
  }

  if ('error' in routeLoad) {
    return <div role="alert">{LANG.unableToLoadPathMessage}</div>;
  }

  return (
    <Provider store={routeLoad.store}>
      <App path={sectionPath} />
    </Provider>
  );
};
