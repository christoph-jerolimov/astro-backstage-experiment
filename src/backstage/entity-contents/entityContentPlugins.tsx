import { createFrontendPlugin } from '@backstage/frontend-plugin-api';
import { useEntity } from '@backstage/plugin-catalog-react';
import { EntityContentBlueprint } from '@backstage/plugin-catalog-react/alpha';
import { Flex, Text } from '@backstage/ui';

const deployments: Record<string, string[]> = {
  'shop-frontend': ['v128 to production, 2 hours ago', 'v127 to production, yesterday'],
  'shop-api': ['v42 to production, 3 days ago'],
};

function Deployments() {
  // The entity of the page that the content is on.
  const { entity } = useEntity();
  return (
    <Flex direction="column" gap="2" role="list" aria-label="Deployments">
      {(deployments[entity.metadata.name] ?? []).map((deployment) => (
        <Text key={deployment} as="p" role="listitem">
          {deployment}
        </Text>
      ))}
    </Flex>
  );
}

function Document({ title, children }: { title: string; children: string }) {
  const { entity } = useEntity();
  return (
    <Flex direction="column" gap="2">
      <Text as="h2" variant="title-small">
        {title} of {entity.metadata.title}
      </Text>
      <Text as="p">{children}</Text>
    </Flex>
  );
}

export const deploymentsPlugin = createFrontendPlugin({
  pluginId: 'deployments',
  extensions: [
    EntityContentBlueprint.make({
      params: {
        path: '/deployments',
        title: 'Deployments',
        // Only for components that are in production.
        filter: { kind: 'component', 'spec.lifecycle': 'production' },
        loader: async () => <Deployments />,
      },
    }),
  ],
});

export const handbookPlugin = createFrontendPlugin({
  pluginId: 'handbook',
  extensions: [
    EntityContentBlueprint.make({
      name: 'runbook',
      params: {
        path: '/runbook',
        title: 'Runbook',
        // Contents of the same group share a tab.
        group: 'documentation',
        loader: async () => <Document title="Runbook">Restart it, then ask the owner.</Document>,
      },
    }),
    EntityContentBlueprint.make({
      name: 'decisions',
      params: {
        path: '/decisions',
        title: 'Decisions',
        group: 'documentation',
        loader: async () => <Document title="Decisions">No decisions were recorded.</Document>,
      },
    }),
  ],
});
