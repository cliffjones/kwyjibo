import { deleteOfflineDeck, readOfflineDeck, writeOfflineDeck } from './offline-deck-cache';

const offlineResult = async (url: string, error: unknown): Promise<{ status: number; text: string | null }> => {
  const cached = await readOfflineDeck(url);
  if (navigator.onLine) {
    console.warn('Unable to fetch a deck; using offline data if available.', error);
  }
  return cached !== null ? { status: 200, text: cached } : { status: 204, text: null };
};

export const loadCachedDeckText = async (
  url: string,
  init?: RequestInit,
): Promise<{ status: number; text: string | null }> => {
  const cacheUrl = new URL(url, document.baseURI).href;
  let response: Response;
  try {
    response = init ? await fetch(url, init) : await fetch(url);
  } catch (error) {
    return offlineResult(cacheUrl, error);
  }

  if (!response.ok || response.status === 204) {
    if ([204, 403, 404, 410].includes(response.status)) {
      await deleteOfflineDeck(cacheUrl);
    }
    return { status: response.status, text: null };
  }

  let text: string;
  try {
    text = await response.text();
  } catch (error) {
    return offlineResult(cacheUrl, error);
  }
  if (response.headers.get('content-type')?.includes('text/html') || /^\s*(?:<!doctype\s+html|<html\b)/i.test(text)) {
    await deleteOfflineDeck(cacheUrl);
    return { status: response.status, text: null };
  }

  if (/(?:^|,)\s*no-store\s*(?:,|$)/i.test(response.headers.get('cache-control') ?? '')) {
    await deleteOfflineDeck(cacheUrl);
  } else {
    await writeOfflineDeck(cacheUrl, text);
  }
  return { status: response.status, text };
};
