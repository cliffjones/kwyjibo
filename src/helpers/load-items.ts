import { DEFAULT_PATH, FILE_EXTENSION, LANG, PLACEHOLDER_PATTERN } from '../constants';
import type { ConfigData, TaskItem } from '../types';
import { showAlert } from '../ui/message/helpers/show-alert';
import { DATA_PATH, K_DELIMS } from './constants';
import { createTaskItem } from './create-task-item';
import { expandRemoteItems } from './expand-remote-items';
import { isConfigData } from './is-config-data';
import { isTaskData } from './is-task-data';
import { parseFileData } from './parse-file-data';
import { parsePathSegment } from './parse-path-segment';
import { resolvePrivateFiles } from './resolve-private-files';
import { validatePathSegment } from './validate-path-segment';

// Loads files corresponding to path segments, returning the combined config data and task items.
export const loadItems = async (path = '/', tokens: string[] = []): Promise<[ConfigData, ...TaskItem[]]> => {
  // Each route segment should name a data file.
  const pathSegments = path.split('/').filter(Boolean);
  const explicitNamespaces = new Set(
    pathSegments
      .filter((segment) => segment.includes(K_DELIMS.namespace) && parsePathSegment(segment).length === 2)
      .map((segment) => validatePathSegment(segment.split(K_DELIMS.namespace, 1)[0]))
      .filter(Boolean),
  );

  // Build each path segment's files together so token checks apply to the segment, not each filename.
  const segmentFiles = pathSegments.map((segment) => {
    const files = parsePathSegment(segment);
    const stem = validatePathSegment(segment);
    if (stem !== DEFAULT_PATH && stem !== 'index' && !segment.includes(K_DELIMS.namespace) && files.length) {
      const namespaceFiles = parsePathSegment(`${segment}${K_DELIMS.namespace}${DEFAULT_PATH}`);
      if (explicitNamespaces.has(stem)) {
        namespaceFiles.pop();
      }
      files.push(...namespaceFiles);
    }
    return { segment, files: [...new Set(files)] };
  });
  const globalIndex = `index.${FILE_EXTENSION}`;
  const routeFiles = [...new Set(segmentFiles.flatMap(({ files }) => files))].filter((file) => file !== globalIndex);

  // If there aren't any valid path segments, load the home page.
  if (!pathSegments.length || !segmentFiles.some(({ files }) => files.length > 0)) {
    routeFiles.push(`${DEFAULT_PATH}.${FILE_EXTENSION}`);
  }
  const candidateFiles = [globalIndex, ...routeFiles];

  // Ask the server which route segments match the supplied tokens.
  const privateFiles = await resolvePrivateFiles(
    segmentFiles.filter(({ files }) => files.length > 0),
    tokens,
  );

  // Load each file, ignoring any that fail to load, and expand any remote references within them.
  const itemGroups = await Promise.all(
    candidateFiles.map(async (file) => {
      const privateContent = file === globalIndex ? undefined : privateFiles.files.get(file);
      const privateSegmentMatched = segmentFiles.some(
        ({ segment, files }) => file !== globalIndex && privateFiles.segments.has(segment) && files.includes(file),
      );
      let data: string;

      if (privateContent != null) {
        data = privateContent;
      } else if (privateSegmentMatched) {
        return [];
      } else {
        // A missing file can return 204. Don't cache that response after a file is added.
        const response = await fetch(`${DATA_PATH}${file.split('/').map(encodeURIComponent).join('/')}`, {
          cache: 'no-store',
        });
        if (response.status === 204 || response.status === 403 || response.status === 404) {
          return [];
        }

        if (!response.ok) {
          showAlert(LANG.unableToLoadMessage.replace(PLACEHOLDER_PATTERN, `"${file}": ${response.status}`));
          return;
        }

        // Some static hosts return the app shell with status 200 when a data file is missing.
        data = await response.text();
        if (
          response.headers.get('content-type')?.includes('text/html') ||
          /^\s*(?:<!doctype\s+html|<html\b)/i.test(data)
        ) {
          return [];
        }
      }

      return expandRemoteItems(parseFileData(data));
    }),
  );

  // Pull the config data off the front of each data set, and flatten it into a single object.
  let configData: ConfigData = {};
  itemGroups.forEach((group) => {
    if (!isConfigData(group?.[0])) {
      return;
    }
    configData = { ...configData, ...group.shift() };
  });

  const items: TaskItem[] = itemGroups.flat().filter(isTaskData).map(createTaskItem);

  return [configData, ...items];
};
