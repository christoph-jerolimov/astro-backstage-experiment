import {
  coreApis,
  createFrontendPlugin,
  createRouteRef,
  PageBlueprint,
  useApi,
  type AppNode,
} from '@backstage/frontend-plugin-api';
import { Box, Flex, Text } from '@backstage/ui';
import { RiNodeTree } from '@remixicon/react';

/** The extensions that every app has, and what each of them does. */
const skeleton: Record<string, string> = {
  app: 'Provides the utility APIs and the theme.',
  'app/root':
    'Has the router. Renders the sign-in page, the wrappers, the elements and the layout.',
  'app/layout': 'Arranges the navigation and the content.',
  'app/nav': 'Renders the navigation, with an item for every page.',
  'app/routes': 'Renders the page of the current location.',
};

function SkeletonNode({ node }: { node: AppNode }) {
  const { id } = node.spec;
  return (
    <Box
      as="section"
      aria-label={id}
      p="3"
      bg="neutral"
      style={{ border: '1px solid var(--bui-border-1)', borderRadius: 'var(--bui-radius-3)' }}
    >
      <Flex direction="column" gap="2">
        <Text as="h3" weight="bold" style={{ fontFamily: 'var(--bui-font-monospace)' }}>
          {id}
        </Text>
        <Text as="p" color="secondary">
          {skeleton[id]}
        </Text>
        {/* The extensions that are attached to this one, by the input they are attached to. */}
        {[...node.edges.attachments].map(([input, attached]) => (
          <Flex key={input} direction="column" gap="1" role="list" aria-label={`${id} ${input}`}>
            <Text as="p" variant="body-small" weight="bold">
              {input}
            </Text>
            {attached.map((child) =>
              child.spec.id in skeleton ? (
                <div key={child.spec.id} role="listitem">
                  <SkeletonNode node={child} />
                </div>
              ) : (
                <Text
                  key={child.spec.id}
                  as="p"
                  role="listitem"
                  variant="body-small"
                  style={{ fontFamily: 'var(--bui-font-monospace)' }}
                >
                  {child.spec.id}
                </Text>
              ),
            )}
          </Flex>
        ))}
      </Flex>
    </Box>
  );
}

function SkeletonPage() {
  // All extensions of the running app, and how they are attached to each other.
  const { tree } = useApi(coreApis.appTree).getTree();
  const app = tree.nodes.get('app');
  return <Box p="4">{app && <SkeletonNode node={app} />}</Box>;
}

export const skeletonPlugin = createFrontendPlugin({
  pluginId: 'skeleton',
  extensions: [
    PageBlueprint.make({
      params: {
        path: '/',
        title: 'Skeleton',
        icon: <RiNodeTree />,
        routeRef: createRouteRef(),
        loader: async () => <SkeletonPage />,
      },
    }),
  ],
});
