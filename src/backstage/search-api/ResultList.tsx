import type { SearchResultSet } from '@backstage/plugin-search-common';
import { Button, Flex, Text } from '@backstage/ui';

export interface ResultListProps {
  resultSet: SearchResultSet;
  /** Missing when the result set has no cursor for that page. */
  onPreviousPage?: () => void;
  onNextPage?: () => void;
}

/** One page of results, and buttons for the pages around it. */
export function ResultList({ resultSet, onPreviousPage, onNextPage }: ResultListProps) {
  return (
    <Flex direction="column" gap="2">
      <Text as="p" role="status" aria-label="Number of results">
        {resultSet.results.length} of {resultSet.numberOfResults} results
      </Text>
      <Flex direction="column" gap="1" role="list" aria-label="Results">
        {resultSet.results.map(({ type, document, rank }) => (
          <Text key={document.title} as="p" role="listitem">
            {rank}. {document.title} ({type})
          </Text>
        ))}
      </Flex>
      <Flex gap="3">
        <Button
          size="small"
          variant="secondary"
          isDisabled={!onPreviousPage}
          onPress={onPreviousPage}
        >
          Previous page
        </Button>
        <Button size="small" variant="secondary" isDisabled={!onNextPage} onPress={onNextPage}>
          Next page
        </Button>
      </Flex>
    </Flex>
  );
}
