'use client';

import { useSettings } from './store';
import enTranslations from '@/locales/en/common.json';
import arTranslations from '@/locales/ar/common.json';

type DeepPartial<T> = { [K in keyof T]?: T[K] extends object ? DeepPartial<T[K]> : T[K] };
type Translations = typeof enTranslations;

const translations: Record<string, DeepPartial<Translations>> = {
  en: enTranslations,
  ar: arTranslations,
};

/** Dot-notation key lookup, e.g. "nav.dashboard" */
function getNestedValue(obj: Record<string, unknown>, path: string): string {
  return path.split('.').reduce<unknown>((o, k) => {
    if (o && typeof o === 'object') return (o as Record<string, unknown>)[k];
    return undefined;
  }, obj) as string ?? path;
}

export function useTranslation() {
  const { language } = useSettings();
  const t = (key: string): string => {
    const dict = (translations[language] ?? translations['en']) as Record<string, unknown>;
    return getNestedValue(dict, key) ?? key;
  };
  const isRTL = language === 'ar';
  return { t, language, isRTL };
}
