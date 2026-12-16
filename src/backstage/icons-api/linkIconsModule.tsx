import { createFrontendModule } from '@backstage/frontend-plugin-api';
import { IconBundleBlueprint } from '@backstage/plugin-app-react';
import { RiBook2Line, RiGlobalLine } from '@remixicon/react';

/**
 * An app doesn't replace the icons API to add icons. The API of the `app` plugin collects
 * the icons of all bundles, and a module adds a bundle.
 */
const linkIcons = IconBundleBlueprint.make({
  name: 'link-icons',
  params: {
    icons: {
      // An entity of the catalog of this app has a link with `icon: web`.
      web: <RiGlobalLine />,
      // No data of this app names this one yet. It is in the list of the icons all the same.
      runbook: <RiBook2Line />,
    },
  },
});

export const linkIconsModule = createFrontendModule({
  pluginId: 'app',
  extensions: [linkIcons],
});
