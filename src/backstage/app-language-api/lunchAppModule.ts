import { ApiBlueprint, coreApis, createFrontendModule } from '@backstage/frontend-plugin-api';
import { createMemoryAppLanguage } from './createMemoryAppLanguage';
import { lunchTranslations } from './lunchTranslations';

/**
 * Replaces the extension `api:app/app-language` of the `app` plugin: same name, same API ref.
 * The translation API depends on the API ref, it gets this implementation.
 */
const memoryAppLanguageApi = ApiBlueprint.make({
  name: 'app-language',
  params: (defineParams) =>
    defineParams({
      api: coreApis.appLanguage,
      deps: {},
      factory: () =>
        createMemoryAppLanguage({ availableLanguages: ['en', 'de', 'fr'], defaultLanguage: 'en' }),
    }),
});

export const lunchAppModule = createFrontendModule({
  pluginId: 'app',
  extensions: [memoryAppLanguageApi, lunchTranslations],
});
