import {
  createFrontendModule,
  createTranslationMessages,
  createTranslationResource,
} from '@backstage/frontend-plugin-api';
import { TranslationBlueprint } from '@backstage/plugin-app-react';
import { weatherTranslationRef } from './weatherPlugin';

/**
 * Adds a language to the messages of the weather plugin. The messages of a language are loaded
 * when the language is used for the first time, usually with a dynamic import.
 */
const germanWeather = TranslationBlueprint.make({
  name: 'weather-de',
  params: {
    resource: createTranslationResource({
      ref: weatherTranslationRef,
      translations: {
        de: async () => ({
          default: createTranslationMessages({
            ref: weatherTranslationRef,
            messages: {
              title: 'Wetter',
              greeting: 'Guten Morgen!',
              forecast: 'In {{city}} wird es heute sonnig.',
              language: 'Sprache',
            },
          }),
        }),
      },
    }),
  },
});

/** Replaces single messages of the default language, the plugin keeps all others. */
const friendlierWeather = TranslationBlueprint.make({
  name: 'weather-overrides',
  params: {
    resource: createTranslationMessages({
      ref: weatherTranslationRef,
      full: false,
      messages: {
        greeting: 'Rise and shine!',
      },
    }),
  },
});

/** Translations can only be installed in the `app` plugin, with a module. */
export const weatherTranslationsModule = createFrontendModule({
  pluginId: 'app',
  extensions: [germanWeather, friendlierWeather],
});
