import { createFrontendModule } from '@backstage/frontend-plugin-api';
import { IconBundleBlueprint } from '@backstage/plugin-app-react';
import { RiCodeSSlashLine, RiDatabase2Line, RiPaletteLine, RiServerLine } from '@remixicon/react';

/**
 * A bundle of icons with their keys. Other bundles and plugins don't import an icon, they ask
 * the icons API of the app for the key.
 */
const teamIcons = IconBundleBlueprint.make({
  name: 'team-icons',
  params: {
    icons: {
      'team:design': <RiPaletteLine />,
      'team:platform': <RiServerLine />,
      'team:data': <RiDatabase2Line />,
      // The app has an icon with this key already, the bundle replaces it.
      'kind:api': <RiCodeSSlashLine />,
    },
  },
});

/** Icon bundles can only be installed in the `app` plugin, with a module. */
export const teamIconsModule = createFrontendModule({
  pluginId: 'app',
  extensions: [teamIcons],
});
