import {
  createTranslationMessages,
  createTranslationRef,
  createTranslationResource,
} from '@backstage/frontend-plugin-api';
import { TranslationBlueprint } from '@backstage/plugin-app-react';

/** The messages of the lunch plugin in English. */
export const lunchTranslationRef = createTranslationRef({
  id: 'lunch',
  messages: {
    title: 'Lunch',
    dish: 'Soup of the day',
    price: 'Price',
    day: 'Served on',
  },
});

const german = createTranslationMessages({
  ref: lunchTranslationRef,
  messages: { title: 'Mittagessen', dish: 'Tagessuppe', price: 'Preis', day: 'Serviert am' },
});

const french = createTranslationMessages({
  ref: lunchTranslationRef,
  messages: { title: 'Déjeuner', dish: 'Soupe du jour', price: 'Prix', day: 'Servie le' },
});

/** The translation API loads the messages of a language when the language is selected. */
export const lunchTranslations = TranslationBlueprint.make({
  name: 'lunch',
  params: {
    resource: createTranslationResource({
      ref: lunchTranslationRef,
      translations: {
        de: async () => ({ default: german }),
        fr: async () => ({ default: french }),
      },
    }),
  },
});
