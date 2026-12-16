import type { AppLanguageApi } from '@backstage/frontend-plugin-api';
import type { Observer } from '@backstage/types';

type Language = { language: string };

/** What `setLanguage()` selects without an argument, as in the implementation of Backstage. */
const FALLBACK_LANGUAGE = 'en';

/**
 * An app language API that keeps the selected language in memory. The implementation of
 * Backstage also writes it to the `localStorage` of the browser, where all apps of a page
 * share it. An app with this one starts with its default language every time.
 */
export function createMemoryAppLanguage(options: {
  availableLanguages: string[];
  defaultLanguage: string;
}): AppLanguageApi {
  const { availableLanguages } = options;
  if (!availableLanguages.includes(options.defaultLanguage)) {
    throw new Error(`The default language '${options.defaultLanguage}' is not available`);
  }
  let current = options.defaultLanguage;
  const observers = new Set<Observer<Language>>();

  return {
    getAvailableLanguages: () => ({ languages: [...availableLanguages] }),
    getLanguage: () => ({ language: current }),
    setLanguage(language = FALLBACK_LANGUAGE) {
      if (language === current) {
        return;
      }
      if (!availableLanguages.includes(language)) {
        throw new Error(
          `Failed to change language to '${language}', available languages are '${availableLanguages.join("', '")}'`,
        );
      }
      current = language;
      for (const observer of [...observers]) {
        observer.next?.({ language });
      }
    },
    language$: () => ({
      subscribe(observerOrNext?: Observer<Language> | ((value: Language) => void)) {
        const observer =
          typeof observerOrNext === 'function' ? { next: observerOrNext } : (observerOrNext ?? {});
        observers.add(observer);
        // A new subscriber gets the current language at once, like from the real API.
        observer.next?.({ language: current });
        return {
          unsubscribe() {
            observers.delete(observer);
          },
          get closed() {
            return !observers.has(observer);
          },
        };
      },
      [Symbol.observable]() {
        return this;
      },
    }),
  };
}
