import {
  createFrontendPlugin,
  createRouteRef,
  PageBlueprint,
  useApi,
} from '@backstage/frontend-plugin-api';
import {
  catalogUnprocessedEntitiesApiRef,
  type UnprocessedEntity,
} from '@backstage/plugin-catalog-unprocessed-entities';
import { Box, Button, Flex, Text } from '@backstage/ui';
import { RiErrorWarningLine } from '@remixicon/react';
import { useCallback, useEffect, useState } from 'react';
import { errorMessagesOf } from './InMemoryUnprocessedEntitiesApi';

interface Lists {
  failed: UnprocessedEntity[];
  pending: UnprocessedEntity[];
}

/** A short report about the entities that are not in the catalog, with the reason. */
function ReportPage() {
  const unprocessedApi = useApi(catalogUnprocessedEntitiesApiRef);
  const [lists, setLists] = useState<Lists>();
  const [error, setError] = useState<string>();

  // The API has a method for each of the two states, the page asks for both.
  const load = useCallback(async () => {
    try {
      const [failed, pending] = await Promise.all([
        unprocessedApi.failed(),
        unprocessedApi.pending(),
      ]);
      setLists({ failed: failed.entities, pending: pending.entities });
    } catch (thrown) {
      setError(String(thrown));
    }
  }, [unprocessedApi]);

  useEffect(() => {
    load();
  }, [load]);

  const remove = async (record: UnprocessedEntity) => {
    // `delete` takes the ID of the record. The answer is empty, so the page loads again.
    await unprocessedApi.delete(record.entity_id);
    await load();
  };

  if (error) {
    return (
      <Box p="4">
        <Text as="p" color="danger" role="alert">
          {error}
        </Text>
      </Box>
    );
  }
  if (!lists) {
    return null;
  }
  return (
    <Box p="4">
      <Flex direction="column" gap="4">
        <Text as="p" role="status">
          Failed: {lists.failed.length}. Pending: {lists.pending.length}.
        </Text>
        <Flex direction="column" gap="3" role="list" aria-label="Failed entities">
          {lists.failed.map((record) => (
            <Flex key={record.entity_id} direction="column" gap="1" role="listitem">
              <Flex align="center" gap="3">
                <Text weight="bold">{record.entity_ref}</Text>
                <Button
                  size="small"
                  variant="secondary"
                  aria-label={`Delete ${record.entity_ref}`}
                  onPress={() => remove(record)}
                >
                  Delete
                </Button>
              </Flex>
              {errorMessagesOf(record).map((message) => (
                <Text key={message} as="p" color="danger">
                  {message}
                </Text>
              ))}
            </Flex>
          ))}
        </Flex>
        <Flex direction="column" gap="1" role="list" aria-label="Pending entities">
          {lists.pending.map((record) => (
            <Text key={record.entity_id} as="p" role="listitem">
              {record.entity_ref} waits for its processing.
            </Text>
          ))}
        </Flex>
      </Flex>
    </Box>
  );
}

const reportPage = PageBlueprint.make({
  params: {
    path: '/',
    title: 'Report',
    icon: <RiErrorWarningLine />,
    routeRef: createRouteRef(),
    loader: async () => <ReportPage />,
  },
});

export const reportPlugin = createFrontendPlugin({
  pluginId: 'unprocessed-report',
  extensions: [reportPage],
});
