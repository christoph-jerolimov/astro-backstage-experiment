import { useApi } from '@backstage/frontend-plugin-api';
import { Flex, Text } from '@backstage/ui';
import { useSyncExternalStore } from 'react';
import { queryLogApiRef } from './queryLogApi';

/** How many queries the list shows. The search page sends one for every change. */
const SHOWN = 4;

/** The last queries that the search API got, from all pages of the app. */
export function QueryLogList() {
  const queryLog = useApi(queryLogApiRef);
  const queries = useSyncExternalStore(queryLog.subscribe, queryLog.getQueries);
  const first = Math.max(0, queries.length - SHOWN);

  return (
    <Flex direction="column" gap="2">
      <Text as="h2" variant="body-large" weight="bold">
        Queries that the search API got: {queries.length}
      </Text>
      <Flex direction="column" gap="1" role="list" aria-label="Queries">
        {queries.slice(first).map((query, index) => (
          <Text key={first + index} as="p" role="listitem">
            {/* JSON has no `undefined`: a query without a cursor shows no `pageCursor`. */}
            <code>{JSON.stringify(query)}</code>
          </Text>
        ))}
      </Flex>
    </Flex>
  );
}
