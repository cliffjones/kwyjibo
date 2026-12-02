import { useEffect, useRef, useState } from 'react';
import { Provider } from 'react-redux';
import { useLocation, useNavigate } from 'react-router';
import { App } from './app';
import { DEFAULT_LANG, LANG, PLACEHOLDER_PATTERN, RTL_LANGS } from './constants';
import { K_DELIMS } from './helpers/constants';
import { loadItems } from './helpers/load-items';
import { createAppStore, type AppStore } from './store';
import { loadTokens } from './store/helpers/load-tokens';
import { saveTokens } from './store/helpers/save-tokens';
import type { ConfigData, TaskItem } from './types';
import { showAlert } from './ui/message/helpers/show-alert';

type RouteLoad = { path: string; sourcePath: string; store: AppStore } | { path: string; error: Error };

export const RouterApp = () => {
  const { pathname: path } = useLocation();
  const navigate = useNavigate();
  const [routeLoad, setRouteLoad] = useState<RouteLoad | null>(null);
  const pendingLoad = useRef<{ key: string; promise: Promise<[ConfigData, ...TaskItem[]]> } | null>(null);

  useEffect(() => {
    let canceled = false;

    const routeTokens: string[] = [];
    const sourcePath =
      path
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
    const tokens = [...new Set([...loadTokens(), ...routeTokens])];
    if (routeTokens.length) {
      saveTokens(tokens);
    }

    if (path !== sourcePath) {
      navigate({ pathname: sourcePath }, { replace: true });
      return () => {
        canceled = true;
      };
    }

    // Reuse an in-flight load when strict mode replays this effect.
    const key = JSON.stringify([sourcePath, tokens]);
    if (pendingLoad.current?.key !== key) {
      pendingLoad.current = { key, promise: loadItems(sourcePath, tokens) };
    }
    const request = pendingLoad.current;

    void request.promise
      .then((data) => {
        // A route change makes this request stale, so don't replace the active route with this result.
        if (!canceled) {
          const [configData, ...items] = data;
          const language = configData.language || DEFAULT_LANG;
          document.documentElement.lang = language;
          document.documentElement.dir = RTL_LANGS.includes(language) ? 'rtl' : 'ltr';
          setRouteLoad({ path, sourcePath, store: createAppStore(sourcePath, configData, items, tokens) });
        }
      })
      .catch((error: unknown) => {
        if (!canceled) {
          const message = LANG.unableToLoadMessage.replace(PLACEHOLDER_PATTERN, `"${sourcePath}"`);
          showAlert(`${message}   ${error}`);
          setRouteLoad({
            path,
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
  }, [navigate, path]);

  if (!routeLoad || routeLoad.path !== path) {
    return <div role="status">{LANG.loadingMessage}</div>;
  }

  if ('error' in routeLoad) {
    return <div role="alert">{LANG.unableToLoadPathMessage}</div>;
  }

  return (
    <Provider store={routeLoad.store}>
      <App path={routeLoad.sourcePath} />
    </Provider>
  );
};
