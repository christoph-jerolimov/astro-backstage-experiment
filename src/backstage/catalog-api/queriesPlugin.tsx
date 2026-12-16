import {
  createFrontendPlugin,
  createRouteRef,
  PageBlueprint,
  useApi,
} from '@backstage/frontend-plugin-api';
import { catalogApiRef } from '@backstage/plugin-catalog-react';
import { Box, Button, Flex, Select, Text } from '@backstage/ui';
import { RiCodeSSlashLine } from '@remixicon/react';
import { useEffect, useState, type CSSProperties } from 'react';
import { examples, formatQuery, runQuery, type CatalogQuery, type QueryResult } from './queries';

const codeStyle: CSSProperties = {
  margin: 0,
  padding: 'var(--bui-space-3)',
  maxHeight: '16rem',
  overflow: 'auto',
  whiteSpace: 'pre-wrap',
  overflowWrap: 'anywhere',
  fontFamily: 'var(--bui-font-monospace)',
  fontSize: 'var(--bui-font-size-2)',
  background: 'var(--bui-bg-neutral-1)',
  border: '1px solid var(--bui-border-1)',
  borderRadius: 'var(--bui-radius-2)',
};

function QueriesPage() {
  // The ref is the one of the catalog plugin. Which catalog answers is up to the app.
  const catalogApi = useApi(catalogApiRef);
  const [query, setQuery] = useState<CatalogQuery>(examples[0].query);
  const [result, setResult] = useState<QueryResult>();

  useEffect(() => {
    let current = true;
    setResult(undefined);
    runQuery(catalogApi, query).then((next) => {
      // An answer to an older query must not replace the one to the current query.
      if (current) setResult(next);
    });
    return () => {
      current = false;
    };
  }, [catalogApi, query]);

  return (
    <Box p="4">
      <Flex direction="column" gap="3">
        <Select
          label="Example"
          size="small"
          options={examples.map(({ title }) => ({ value: title, label: title }))}
          defaultValue={examples[0].title}
          onChange={(title) => setQuery(examples.find((one) => one.title === title)!.query)}
        />
        <pre style={codeStyle} role="region" aria-label="Request">
          {formatQuery(query)}
        </pre>
        {result?.response !== undefined && (
          <pre style={codeStyle} role="region" aria-label="Response" tabIndex={0}>
            {result.response}
          </pre>
        )}
        {result?.error && (
          <Text as="p" color="danger" role="alert">
            {result.error}
          </Text>
        )}
        {result?.next && (
          <Flex>
            <Button size="small" variant="secondary" onPress={() => setQuery(result.next!)}>
              Next page
            </Button>
          </Flex>
        )}
      </Flex>
    </Box>
  );
}

const queriesPage = PageBlueprint.make({
  params: {
    path: '/queries',
    title: 'Queries',
    icon: <RiCodeSSlashLine />,
    routeRef: createRouteRef(),
    loader: async () => <QueriesPage />,
  },
});

export const queriesPlugin = createFrontendPlugin({
  pluginId: 'catalog-queries',
  extensions: [queriesPage],
});
