import { describe, expect, it, vi } from 'vitest';
import { createMemoryAppLanguage } from './createMemoryAppLanguage';

const create = () =>
  createMemoryAppLanguage({ availableLanguages: ['en', 'de', 'fr'], defaultLanguage: 'de' });

describe('createMemoryAppLanguage', () => {
  it('starts with the default language', () => {
    const appLanguageApi = create();
    expect(appLanguageApi.getLanguage()).toEqual({ language: 'de' });
    expect(appLanguageApi.getAvailableLanguages()).toEqual({ languages: ['en', 'de', 'fr'] });
    expect(() =>
      createMemoryAppLanguage({ availableLanguages: ['en'], defaultLanguage: 'de' }),
    ).toThrow("The default language 'de' is not available");
  });

  it('tells a subscriber the current language, and every change', () => {
    const appLanguageApi = create();
    const next = vi.fn();
    const subscription = appLanguageApi.language$().subscribe(next);
    expect(next).toHaveBeenLastCalledWith({ language: 'de' });

    appLanguageApi.setLanguage('fr');
    expect(next).toHaveBeenLastCalledWith({ language: 'fr' });
    // The language that is selected already is no change.
    appLanguageApi.setLanguage('fr');
    expect(next).toHaveBeenCalledTimes(2);

    subscription.unsubscribe();
    appLanguageApi.setLanguage('de');
    expect(next).toHaveBeenCalledTimes(2);
  });

  it('selects English without a language, and rejects a language that is not available', () => {
    const appLanguageApi = create();
    appLanguageApi.setLanguage();
    expect(appLanguageApi.getLanguage()).toEqual({ language: 'en' });

    expect(() => appLanguageApi.setLanguage('it')).toThrow(
      "Failed to change language to 'it', available languages are 'en', 'de', 'fr'",
    );
    expect(appLanguageApi.getLanguage()).toEqual({ language: 'en' });
  });
});
