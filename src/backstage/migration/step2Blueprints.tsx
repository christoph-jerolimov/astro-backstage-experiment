import { convertLegacyRouteRefs } from '@backstage/core-compat-api';
import {
  ApiBlueprint,
  coreApis,
  createFrontendPlugin,
  PageBlueprint,
} from '@backstage/frontend-plugin-api';
import { EntityCardBlueprint } from '@backstage/plugin-catalog-react/alpha';
import { Box } from '@backstage/ui';
import { RiPhoneLine } from '@remixicon/react';
import { OnCallClient } from '../first-plugin/api';
import { OnCallCard, onCallApiRef, rootRouteRef, ShiftsList } from './legacy';

// The route refs of the old system, with the types of the new one.
const routes = convertLegacyRouteRefs({ root: rootRouteRef });

/**
 * A plugin of the new frontend system around the old components. Every extension is a
 * blueprint now. The components did not change: they still call the hooks of
 * `@backstage/core-plugin-api`. That package works in both systems.
 */
export default createFrontendPlugin({
  pluginId: 'on-call',
  title: 'On call',
  icon: <RiPhoneLine />,
  routes,
  extensions: [
    PageBlueprint.make({
      params: {
        path: '/on-call',
        routeRef: routes.root,
        // The page of the framework has a header. The old `<Page>` and `<Header>` go away.
        loader: async () => (
          <Box p="4">
            <ShiftsList />
          </Box>
        ),
      },
    }),
    EntityCardBlueprint.make({
      params: {
        type: 'info',
        filter: { kind: 'component' },
        loader: async () => <OnCallCard />,
      },
    }),
    // The API was an option of the old plugin. It is an extension now, with the same factory.
    ApiBlueprint.make({
      params: (defineParams) =>
        defineParams({
          api: onCallApiRef,
          deps: { fetchApi: coreApis.fetch },
          factory: ({ fetchApi }) => new OnCallClient({ fetchApi }),
        }),
    }),
  ],
});
