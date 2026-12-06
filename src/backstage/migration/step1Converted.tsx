import { convertLegacyPageExtension, convertLegacyPlugin } from '@backstage/core-compat-api';
import { convertLegacyEntityCardExtension } from '@backstage/plugin-catalog-react/alpha';
import { EntityOnCallCard, OnCallPage, onCallPlugin } from './legacy';

/**
 * The old plugin as a plugin for the new frontend system, without a change to its code.
 * `convertLegacyPlugin` takes the ID, the routes and the APIs of the old plugin. The
 * extensions are listed, because the old plugin does not know them: they are components.
 */
export default convertLegacyPlugin(onCallPlugin, {
  extensions: [
    // What the app had in its `<Route path="/on-call" …>` is a default of the plugin now.
    convertLegacyPageExtension(OnCallPage, { path: '/on-call' }),
    // And this was the place of the card in the `EntityPage.tsx` of the app.
    convertLegacyEntityCardExtension(EntityOnCallCard, {
      type: 'info',
      filter: { kind: 'component' },
    }),
  ],
});
