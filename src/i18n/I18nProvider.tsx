import { createContext, useCallback, useContext, useEffect, useMemo, type ReactNode } from 'react';
import type { Localized } from '../content/types';
import type { UiLanguage } from '../db/types';
import { en } from './en';
import { fr, type MessageKey } from './fr';

const dictionaries: Record<UiLanguage, Record<MessageKey, string>> = { fr, en };

export type TranslateFn = (key: MessageKey, params?: Record<string, string | number>) => string;

interface I18nValue {
  language: UiLanguage;
  t: TranslateFn;
  formatDate: (iso: string) => string;
  /** Texte pédagogique localisé (consignes, explications). */
  loc: (text: Localized) => string;
}

const I18nContext = createContext<I18nValue | null>(null);

export function translate(language: UiLanguage, key: MessageKey, params?: Record<string, string | number>): string {
  const template = dictionaries[language][key] ?? fr[key];
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (match, name: string) => (name in params ? String(params[name]) : match));
}

export function I18nProvider({ language, children }: { language: UiLanguage; children: ReactNode }) {
  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const t = useCallback<TranslateFn>((key, params) => translate(language, key, params), [language]);
  const value = useMemo<I18nValue>(
    () => ({
      language,
      t,
      loc: (text: Localized) => text[language],
      formatDate: (iso) =>
        new Intl.DateTimeFormat(language === 'fr' ? 'fr-FR' : 'en-US', { dateStyle: 'medium', timeStyle: 'short' }).format(
          new Date(iso),
        ),
    }),
    [language, t],
  );
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used inside I18nProvider');
  return ctx;
}
