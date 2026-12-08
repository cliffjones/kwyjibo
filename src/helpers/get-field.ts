import { LANG } from '../constants';
import type { ConfigData } from '../types';

type ConfigLangField = keyof ConfigData & keyof typeof LANG;

export const getField = (configData: ConfigData, field: ConfigLangField): string =>
  typeof configData[field] === 'string' ? configData[field] : LANG[field];
