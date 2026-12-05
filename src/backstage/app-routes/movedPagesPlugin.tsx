import {
  createFrontendPlugin,
  createRouteRef,
  PageBlueprint,
} from '@backstage/frontend-plugin-api';
import { Box, Flex, Link, Text } from '@backstage/ui';
import { RiSignpostLine } from '@remixicon/react';

/** Paths that other sites and bookmarks still have, and what the app does with them. */
const oldLinks = [
  { path: '/svc/payments', result: 'a redirect to the payments service' },
  { path: '/info', result: 'a redirect to the about page' },
  { path: '/team/checkout', result: 'no page and no redirect' },
];

function OldLinksPage() {
  return (
    <Box p="4">
      <Flex direction="column" gap="2" role="list" aria-label="Old links">
        {oldLinks.map(({ path, result }) => (
          <Flex key={path} gap="2" role="listitem">
            <Link href={path}>{path}</Link>
            <Text color="secondary">{result}</Text>
          </Flex>
        ))}
      </Flex>
    </Box>
  );
}

export const movedPagesPlugin = createFrontendPlugin({
  pluginId: 'moved-pages',
  extensions: [
    PageBlueprint.make({
      params: {
        path: '/old-links',
        title: 'Old links',
        icon: <RiSignpostLine />,
        routeRef: createRouteRef(),
        loader: async () => <OldLinksPage />,
      },
    }),
  ],
});
