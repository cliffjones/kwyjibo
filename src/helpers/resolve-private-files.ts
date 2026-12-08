import { LANG } from '../constants';
import { showAlert } from '../ui/message/helpers/show-alert';
import { BASE_URL, EMPTY_PRIVATE_FILES } from './constants';
import { isPrivateFilesResponse } from './is-private-files-response';
import { loadOfflinePrivateFiles, saveOfflinePrivateFiles } from './offline-private-files';
import { PathSegmentFiles, PrivateFiles } from './types';

export const resolvePrivateFiles = async (
  pathSegments: PathSegmentFiles[],
  tokens: string[],
): Promise<PrivateFiles> => {
  if (!pathSegments.length || !tokens.length) {
    return EMPTY_PRIVATE_FILES;
  }

  const loadOffline = async (error: unknown): Promise<PrivateFiles> => {
    if (navigator.onLine) {
      console.warn('Unable to fetch private decks; using offline data if available.', error);
    }
    const result = await loadOfflinePrivateFiles(pathSegments, tokens);
    return {
      segments: new Set(result.segments),
      files: new Map(result.files.map(({ name, content }) => [name, content])),
    };
  };

  let response: Response;
  try {
    response = await fetch(`${BASE_URL}private.php`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ segments: pathSegments, tokens }),
    });
  } catch (error) {
    return loadOffline(error);
  }

  try {
    if (!response.ok) {
      showAlert(LANG.unableToLoadPrivateDataMessage);
      return EMPTY_PRIVATE_FILES;
    }

    let result: unknown;
    try {
      result = await response.json();
    } catch (error) {
      if (error instanceof TypeError) {
        return loadOffline(error);
      }
      throw error;
    }
    const segmentFiles = new Map(pathSegments.map(({ segment, files }) => [segment, files]));
    if (
      !isPrivateFilesResponse(result) ||
      result.segments.some((segment) => !segmentFiles.has(segment)) ||
      result.files.some(
        ({ segment, name }) => !result.segments.includes(segment) || !segmentFiles.get(segment)?.includes(name),
      )
    ) {
      showAlert(LANG.unableToLoadPrivateDataMessage);
      return EMPTY_PRIVATE_FILES;
    }

    await saveOfflinePrivateFiles(pathSegments, tokens, result);
    return {
      segments: new Set(result.segments),
      files: new Map(result.files.map(({ name, content }) => [name, content])),
    };
  } catch (error) {
    showAlert(`${LANG.unableToLoadPrivateDataMessage}   ${error}`);
    return EMPTY_PRIVATE_FILES;
  }
};
