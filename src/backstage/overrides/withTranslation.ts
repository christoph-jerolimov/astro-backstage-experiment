import { createFrontendModule, createTranslationMessages } from '@backstage/frontend-plugin-api';
import { TranslationBlueprint } from '@backstage/plugin-app-react';
import { statusTranslationRef } from './statusPlugin';

/**
 * Replaces one text of the plugin. `full: false` says that the other messages stay as the
 * plugin has them. Translations are extensions of the `app` plugin.
 */
export const translationModule = createFrontendModule({
  pluginId: 'app',
  extensions: [
    TranslationBlueprint.make({
      name: 'status-texts',
      params: {
        resource: createTranslationMessages({
          ref: statusTranslationRef,
          full: false,
          messages: {
            headline: 'How the shop is doing',
          },
        }),
      },
    }),
  ],
});
