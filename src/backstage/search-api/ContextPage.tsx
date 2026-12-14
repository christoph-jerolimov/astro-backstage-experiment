import { SearchContextProvider, useSearch } from '@backstage/plugin-search-react';
import { Box, Flex, Text, TextField } from '@backstage/ui';
import { QueryLogList } from './QueryLogList';
import { ResultList } from './ResultList';

/** The state of a search. The context has no query for the search API until it changes. */
const initialState = { term: '', types: [], filters: {}, pageLimit: 2 };

function ContextSearch() {
  // The context calls the search API when a part of its state changes. The components
  // below the provider share the state and the result.
  const { term, setTerm, result, fetchPreviousPage, fetchNextPage } = useSearch();

  return (
    <Flex direction="column" gap="5">
      <TextField label="Term of the context" size="small" value={term} onChange={setTerm} />
      {result.error && (
        <Text as="p" color="danger" role="alert">
          {String(result.error)}
        </Text>
      )}
      {result.value && (
        <ResultList
          resultSet={result.value}
          // The context has these functions only when the result has a cursor.
          onPreviousPage={fetchPreviousPage}
          onNextPage={fetchNextPage}
        />
      )}
    </Flex>
  );
}

/** The same search with the context of `@backstage/plugin-search-react`. */
export function ContextPage() {
  return (
    <Box p="4">
      <Flex direction="column" gap="5">
        <SearchContextProvider initialState={initialState}>
          <ContextSearch />
        </SearchContextProvider>
        <QueryLogList />
      </Flex>
    </Box>
  );
}
