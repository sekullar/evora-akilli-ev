import { tr, type Dictionary } from './tr';
import { en } from './en';
import type { Lang } from './routes';

export function getDict(lang: Lang): Dictionary {
  return lang === 'en' ? en : tr;
}

export type { Dictionary };
export * from './routes';
