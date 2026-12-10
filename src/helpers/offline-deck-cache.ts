import { showAlert } from '../ui/message/helpers/show-alert';
import { BASE_URL } from './constants';

const cacheName = `kwyjibo-decks:${BASE_URL}`;

const openCache = async (): Promise<Cache | null> => {
  if (!('caches' in globalThis)) {
    return null;
  }
  try {
    return await caches.open(cacheName);
  } catch (error) {
    showAlert(`Unable to open the offline deck cache.   ${error}`);
    return null;
  }
};

export const readOfflineDeck = async (url: string): Promise<string | null> => {
  try {
    const cache = await openCache();
    const response = await cache?.match(url);
    return response ? await response.text() : null;
  } catch (error) {
    showAlert(`Unable to read an offline deck.   ${error}`);
    return null;
  }
};

export const writeOfflineDeck = async (url: string, text: string): Promise<void> => {
  try {
    const cache = await openCache();
    await cache?.put(url, new Response(text, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } }));
  } catch (error) {
    showAlert(`Unable to save an offline deck.   ${error}`);
  }
};

export const deleteOfflineDeck = async (url: string): Promise<void> => {
  try {
    const cache = await openCache();
    await cache?.delete(url);
  } catch (error) {
    showAlert(`Unable to remove an offline deck.   ${error}`);
  }
};

export const deleteOfflineDecksWithPrefix = async (prefix: string): Promise<void> => {
  try {
    const cache = await openCache();
    if (!cache) {
      return;
    }
    const keys = await cache.keys();
    await Promise.all(keys.filter((key) => key.url.startsWith(prefix)).map((key) => cache.delete(key)));
  } catch (error) {
    showAlert(`Unable to remove offline decks.   ${error}`);
  }
};

export const readOfflineDecksWithPrefix = async (prefix: string): Promise<string[]> => {
  try {
    const cache = await openCache();
    if (!cache) {
      return [];
    }
    const keys = (await cache.keys()).filter((key) => key.url.startsWith(prefix));
    const responses = await Promise.all(keys.map((key) => cache.match(key)));
    return await Promise.all(
      responses.filter((response): response is Response => !!response).map((response) => response.text()),
    );
  } catch (error) {
    showAlert(`Unable to read offline decks.   ${error}`);
    return [];
  }
};
