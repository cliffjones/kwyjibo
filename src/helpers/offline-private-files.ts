import { showAlert } from '../ui/message/helpers/show-alert';
import { isPlainObject } from '../utils/is-plain-object';
import { BASE_URL } from './constants';
import { isPrivateFilesResponse } from './is-private-files-response';
import { deleteOfflineDecksWithPrefix, readOfflineDecksWithPrefix, writeOfflineDeck } from './offline-deck-cache';
import type { PathSegmentFiles, PrivateFilesResponse } from './types';

const digest = async (value: string): Promise<string> => {
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return Array.from(new Uint8Array(hash), (byte) => byte.toString(16).padStart(2, '0')).join('');
};

const hashTokens = async (tokens: string[]) =>
  Promise.all([...new Set(tokens.map((token) => token.replace(/=$/, '')))].sort().map(digest));

const cacheKeys = async (segment: string, tokenHash: string) => {
  const segmentHash = await digest(segment);
  const prefix = new URL(`${BASE_URL}__offline_private__/${segmentHash}/`, location.origin).href;
  return { prefix, key: `${prefix}${tokenHash}` };
};

const findCachedFiles = async (prefix: string, tokenHashes: string[]): Promise<PrivateFilesResponse | null> => {
  for (const text of await readOfflineDecksWithPrefix(prefix)) {
    const cached: unknown = JSON.parse(text);
    if (
      isPlainObject(cached) &&
      Array.isArray(cached.tokenHashes) &&
      cached.tokenHashes.length > 0 &&
      cached.tokenHashes.every((hash: unknown) => typeof hash === 'string' && tokenHashes.includes(hash)) &&
      isPrivateFilesResponse(cached.data)
    ) {
      return cached.data;
    }
  }
  return null;
};

export const saveOfflinePrivateFiles = async (
  segments: PathSegmentFiles[],
  tokens: string[],
  result: PrivateFilesResponse,
): Promise<void> => {
  if (!('caches' in globalThis) || !crypto.subtle || !tokens.length) {
    return;
  }
  try {
    const tokenHashes = await hashTokens(tokens);
    const tokenHash = await digest(JSON.stringify(tokenHashes));
    await Promise.all(
      segments.map(async ({ segment, files }) => {
        const { prefix, key } = await cacheKeys(segment, tokenHash);
        const previous = await findCachedFiles(prefix, tokenHashes);
        const retained = previous
          ? previous.files.filter((file) => file.segment === segment && !files.includes(file.name))
          : [];
        await deleteOfflineDecksWithPrefix(prefix);
        if (result.segments.includes(segment)) {
          await writeOfflineDeck(
            key,
            JSON.stringify({
              tokenHashes,
              data: {
                segments: [segment],
                files: [...retained, ...result.files.filter((file) => file.segment === segment)],
              },
            }),
          );
        }
      }),
    );
  } catch (error) {
    showAlert(`Unable to save private decks for offline use.   ${error}`);
  }
};

export const loadOfflinePrivateFiles = async (
  segments: PathSegmentFiles[],
  tokens: string[],
): Promise<PrivateFilesResponse> => {
  const result: PrivateFilesResponse = { segments: [], files: [] };
  if (!('caches' in globalThis) || !crypto.subtle || !tokens.length) {
    return result;
  }
  try {
    const tokenHashes = await hashTokens(tokens);
    const tokenHash = await digest(JSON.stringify(tokenHashes));
    for (const { segment, files } of segments) {
      const { prefix } = await cacheKeys(segment, tokenHash);
      const cached = await findCachedFiles(prefix, tokenHashes);
      if (!cached || !cached.segments.includes(segment)) {
        continue;
      }
      result.segments.push(segment);
      result.files.push(...cached.files.filter((file) => file.segment === segment && files.includes(file.name)));
    }
  } catch (error) {
    showAlert(`Unable to load private decks for offline use.   ${error}`);
  }
  return result;
};
