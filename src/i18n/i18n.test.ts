import { describe, expect, it } from 'vitest';
import { en } from './en';
import { fr } from './fr';
import { translate } from './I18nProvider';

describe('i18n dictionaries', () => {
  it('have exactly the same keys', () => {
    expect(Object.keys(en).sort()).toEqual(Object.keys(fr).sort());
  });
  it('use the same placeholders in both languages', () => {
    const placeholders = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort();
    for (const key of Object.keys(fr) as (keyof typeof fr)[]) {
      expect(placeholders(en[key]), key).toEqual(placeholders(fr[key]));
    }
  });
  it('interpolates parameters', () => {
    expect(translate('fr', 'home.greeting', { name: 'Momo' })).toBe('Bonjour Momo');
    expect(translate('en', 'onboarding.step', { current: 1, total: 4 })).toBe('Step 1 of 4');
  });
});
