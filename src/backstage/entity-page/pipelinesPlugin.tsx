import { createFrontendPlugin } from '@backstage/frontend-plugin-api';
import { useEntity } from '@backstage/plugin-catalog-react';
import { EntityContentBlueprint } from '@backstage/plugin-catalog-react/alpha';
import { Text } from '@backstage/ui';

function Pipelines() {
  const { entity } = useEntity();
  return <Text as="p">The last pipeline of {entity.metadata.title} passed.</Text>;
}

/** A plugin that knows nothing about the groups of this app: it uses a group of the catalog. */
export const pipelinesPlugin = createFrontendPlugin({
  pluginId: 'pipelines',
  extensions: [
    EntityContentBlueprint.make({
      params: {
        path: '/pipelines',
        title: 'Pipelines',
        group: 'deployment',
        loader: async () => <Pipelines />,
      },
    }),
  ],
});
