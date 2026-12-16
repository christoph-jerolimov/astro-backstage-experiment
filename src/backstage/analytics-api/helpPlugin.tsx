import {
  createFrontendPlugin,
  createRouteRef,
  PageBlueprint,
} from '@backstage/frontend-plugin-api';
import { Box, Flex } from '@backstage/ui';
import { RiInformationLine, RiQuestionLine } from '@remixicon/react';
import { CapturedEvents } from './CapturedEvents';
import { HelpArticles } from './HelpArticles';

const helpPage = PageBlueprint.make({
  params: {
    path: '/',
    title: 'Help',
    icon: <RiQuestionLine />,
    routeRef: createRouteRef(),
    loader: async () => (
      <Box p="4">
        <Flex direction="column" gap="5">
          <HelpArticles />
          <CapturedEvents />
        </Flex>
      </Box>
    ),
  },
});

const aboutPage = PageBlueprint.make({
  name: 'about',
  params: {
    path: '/about',
    title: 'About',
    icon: <RiInformationLine />,
    routeRef: createRouteRef(),
    loader: async () => (
      <Box p="4">
        <CapturedEvents />
      </Box>
    ),
  },
});

export const helpPlugin = createFrontendPlugin({
  pluginId: 'help',
  extensions: [helpPage, aboutPage],
});
