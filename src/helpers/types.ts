import { LANG } from '../constants';
import { DeckConfig } from '../types';

export type PathSegmentFiles = { segment: string; files: string[] };
export type PrivateFile = { segment: string; name: string; content: string };
export type PrivateFilesResponse = { segments: string[]; files: PrivateFile[] };
export type PrivateFiles = { segments: Set<string>; files: Map<string, string> };

export type JsonContext = {
  kind: 'root' | 'object' | 'array';
  expecting: 'key' | 'colon' | 'value' | 'after';
};

export type ConfigLangField = keyof DeckConfig & keyof typeof LANG;
