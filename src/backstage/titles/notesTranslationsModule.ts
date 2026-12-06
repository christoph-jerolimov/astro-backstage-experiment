import {
  createFrontendModule,
  createTranslationMessages,
  createTranslationResource,
} from '@backstage/frontend-plugin-api';
import { TranslationBlueprint } from '@backstage/plugin-app-react';
import { notesTranslationRef } from './notesPlugin';

/** The German messages of the notes plugin. The keys of nested messages are joined with dots. */
const germanNotes = TranslationBlueprint.make({
  name: 'notes-de',
  params: {
    resource: createTranslationResource({
      ref: notesTranslationRef,
      translations: {
        de: async () => ({
          default: createTranslationMessages({
            ref: notesTranslationRef,
            messages: {
              'page.title': 'Notizen',
              'mine.title': 'Meine Notizen',
              'mine.text': 'Du hast {{count}} Notizen.',
              'shared.title': 'Geteilte Notizen',
              'shared.text': 'Niemand hat eine Notiz mit dir geteilt.',
              'entity.title': 'Notizen',
              'entity.text': 'Keine Notizen zu dieser Entität.',
              language: 'Sprache',
            },
          }),
        }),
      },
    }),
  },
});

/** Translations are extensions of the `app` plugin, so a module adds them. */
export const notesTranslationsModule = createFrontendModule({
  pluginId: 'app',
  extensions: [germanNotes],
});
