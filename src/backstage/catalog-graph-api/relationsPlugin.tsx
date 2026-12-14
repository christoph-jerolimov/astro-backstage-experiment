import {
  createFrontendPlugin,
  createRouteRef,
  PageBlueprint,
  useApi,
} from '@backstage/frontend-plugin-api';
import { catalogGraphApiRef } from '@backstage/plugin-catalog-graph';
import { Box, Flex, Text } from '@backstage/ui';
import { RiNodeTree } from '@remixicon/react';
import type { CSSProperties } from 'react';
import { relationRows } from './graphApi';

const cellStyle: CSSProperties = {
  padding: '6px 24px 6px 0',
  textAlign: 'left',
  borderBottom: '1px solid var(--bui-border-1)',
};

/** Shows what the catalog graph API of the app says. The graph page reads the same values. */
function RelationsPage() {
  // The API has no methods: it is three lists that are ready when the app starts.
  const graphApi = useApi(catalogGraphApiRef);
  const rows = relationRows(graphApi);

  return (
    <Box p="4">
      <Flex direction="column" gap="4">
        <Text as="p" role="status">
          The graph knows {graphApi.knownRelations.length} relations in{' '}
          {graphApi.knownRelationPairs.length} pairs, and follows {graphApi.defaultRelations.length}{' '}
          of them by default.
        </Text>
        <table aria-label="Known relations" style={{ borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              {['Relation', 'The other direction', 'Followed by default'].map((title) => (
                <th key={title} scope="col" style={cellStyle}>
                  <Text weight="bold">{title}</Text>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(({ relation, opposite, byDefault }) => (
              <tr key={relation}>
                <th scope="row" style={cellStyle}>
                  <Text>{relation}</Text>
                </th>
                <td style={cellStyle}>
                  <Text>{opposite ?? 'No pair'}</Text>
                </td>
                <td style={cellStyle}>
                  <Text>{byDefault ? 'Yes' : 'No'}</Text>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Flex>
    </Box>
  );
}

const relationsPage = PageBlueprint.make({
  params: {
    path: '/',
    title: 'Relations',
    icon: <RiNodeTree />,
    routeRef: createRouteRef(),
    loader: async () => <RelationsPage />,
  },
});

export const relationsPlugin = createFrontendPlugin({
  pluginId: 'relations',
  extensions: [relationsPage],
});
