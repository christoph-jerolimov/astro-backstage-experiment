import {
  createFrontendPlugin,
  createRouteRef,
  PageBlueprint,
} from '@backstage/frontend-plugin-api';
import { Box, Flex, Text } from '@backstage/ui';
import { RiQuestionLine } from '@remixicon/react';
import { faq } from './inMemorySearchApi';

function FaqPage() {
  return (
    <Box p="4">
      <Flex direction="column" gap="4">
        {faq.map((question) => (
          <Flex key={question.title} direction="column" gap="1">
            <Text as="h2" variant="title-x-small">
              {question.title}
            </Text>
            <Text as="p">{question.text}</Text>
          </Flex>
        ))}
      </Flex>
    </Box>
  );
}

/** The plugin with the questions that the search finds. */
export const faqPlugin = createFrontendPlugin({
  pluginId: 'faq',
  extensions: [
    PageBlueprint.make({
      params: {
        path: '/faq',
        title: 'FAQ',
        icon: <RiQuestionLine />,
        routeRef: createRouteRef(),
        loader: async () => <FaqPage />,
      },
    }),
  ],
});
