import { createFrontendModule } from '@backstage/frontend-plugin-api';
import {
  SearchResultListItemBlueprint,
  type BaseSearchResultListItemProps,
} from '@backstage/plugin-search-react/alpha';
import { Box, Flex, Link, Text } from '@backstage/ui';
import { RiQuestionLine } from '@remixicon/react';

/** A question, with more room for the answer than the default item has. */
function FaqResultItem({ result, rank, icon }: BaseSearchResultListItemProps) {
  if (!result) {
    return null;
  }
  return (
    <Box p="1">
      <Flex gap="3" align="start">
        <span style={{ flexShrink: 0 }}>{icon}</span>
        <Flex direction="column" gap="1">
          <Link href={result.location} weight="bold">
            {result.title}
          </Link>
          <Text as="p">{result.text}</Text>
          <Text as="p" variant="body-small" color="secondary">
            Question from the FAQ, result {rank}
          </Text>
        </Flex>
      </Flex>
    </Box>
  );
}

/** The result item for the questions of the `faq` plugin, installed as a module for it. */
export const faqResultItemModule = createFrontendModule({
  pluginId: 'faq',
  extensions: [
    SearchResultListItemBlueprint.make({
      params: {
        icon: <RiQuestionLine />,
        // The results that this item is for. The search page ignores items without a predicate.
        predicate: (result) => result.type === 'faq',
        // The component is loaded when the first result of that type is shown.
        component: async () => FaqResultItem,
      },
    }),
  ],
});
