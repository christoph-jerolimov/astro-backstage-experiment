import {
  ApiBlueprint,
  coreApis,
  createFrontendModule,
  type AppLanguageApi,
} from '@backstage/frontend-plugin-api';

type Listener = (value: { language: string }) => void;

/**
 * A language API that keeps the language in memory. The default one stores it in the
 * `localStorage` of the browser, for all apps of all posts.
 */
function createMemoryLanguageApi(languages: string[]): AppLanguageApi {
  let language = languages[0];
  const listeners = new Set<Listener>();
  const observable = {
    [Symbol.observable]: () => observable,
    subscribe(observerOrNext?: unknown) {
      const next: Listener =
        typeof observerOrNext === 'function'
          ? (observerOrNext as Listener)
          : (value) => (observerOrNext as { next?: Listener } | undefined)?.next?.(value);
      listeners.add(next);
      // A new subscriber gets the current language at once.
      next({ language });
      return {
        unsubscribe: () => void listeners.delete(next),
        get closed() {
          return !listeners.has(next);
        },
      };
    },
  };
  return {
    getAvailableLanguages: () => ({ languages }),
    getLanguage: () => ({ language }),
    setLanguage(next = languages[0]) {
      if (next === language || !languages.includes(next)) return;
      language = next;
      listeners.forEach((listener) => listener({ language }));
    },
    language$: () => observable as ReturnType<AppLanguageApi['language$']>,
  };
}

/** Replaces the language API of the app. The translation API follows the language of it. */
export const memoryLanguageModule = createFrontendModule({
  pluginId: 'app',
  extensions: [
    ApiBlueprint.make({
      name: 'app-language',
      params: (defineParams) =>
        defineParams({
          api: coreApis.appLanguage,
          deps: {},
          factory: () => createMemoryLanguageApi(['en', 'de']),
        }),
    }),
  ],
});
