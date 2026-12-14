import {
  createFrontendPlugin,
  createRouteRef,
  PageBlueprint,
  useApi,
} from '@backstage/frontend-plugin-api';
import { configSchemaApiRef, type ConfigSchemaResult } from '@backstage/plugin-config-schema';
import { Box, CellText, Flex, Select, Table, Text, type ColumnConfig } from '@backstage/ui';
import { RiKey2Line } from '@remixicon/react';
import { useEffect, useMemo, useState } from 'react';
import { listKeys, type SchemaKey } from './listKeys';
import { schemaApi } from './schemaApi';
import { schemas } from './schemas';

/** The last result of the config schema API. It is `undefined` until the first one arrives. */
function useConfigSchema(): ConfigSchemaResult | undefined {
  const configSchemaApi = useApi(configSchemaApiRef);
  const [result, setResult] = useState<ConfigSchemaResult>();
  useEffect(() => {
    // The API has no method that returns the schema. It has an observable, which calls
    // `next` when the schema is loaded, and again when an implementation has a new one.
    const subscription = configSchemaApi.schema$().subscribe({ next: setResult });
    return () => subscription.unsubscribe();
  }, [configSchemaApi]);
  return result;
}

type Row = SchemaKey & { id: string };

const columns: ColumnConfig<Row>[] = [
  { id: 'key', label: 'Key', isRowHeader: true, cell: (row) => <CellText title={row.key} /> },
  { id: 'type', label: 'Type', cell: (row) => <CellText title={row.type} /> },
  { id: 'visibility', label: 'Visibility', cell: (row) => <CellText title={row.visibility} /> },
  {
    id: 'required',
    label: 'Required',
    cell: (row) => <CellText title={row.required ? 'yes' : 'no'} />,
  },
];

const visibilities = ['all', 'frontend', 'backend', 'secret'];

function KeysPage() {
  const result = useConfigSchema();
  // The name of the schema that the API has now. It is still the same after a visit of
  // the other page.
  const schemaName = Object.keys(schemas).find((name) => schemas[name] === result?.schema);
  const [visibility, setVisibility] = useState('all');

  const rows = useMemo(
    () =>
      listKeys(result?.schema ?? {})
        .filter((key) => visibility === 'all' || key.visibility === visibility)
        .map((key) => ({ ...key, id: key.key })),
    [result, visibility],
  );

  return (
    <Box p="4">
      <Flex direction="column" gap="4">
        <Flex gap="3" align="end">
          <Select
            label="Schema"
            size="small"
            options={Object.keys(schemas).map((value) => ({ value, label: value }))}
            value={schemaName}
            // The new schema arrives through the observable, on this page and on the page
            // of the config schema plugin.
            onChange={(value) => schemaApi.setSchema(schemas[String(value)])}
          />
          <Select
            label="Visibility"
            size="small"
            options={visibilities.map((value) => ({ value, label: value }))}
            value={visibility}
            onChange={(value) => setVisibility(String(value))}
          />
        </Flex>
        <Text as="p" role="status">
          {result?.schema
            ? `The schema has ${rows.length} keys with the visibility "${visibility}".`
            : 'The API has no schema.'}
        </Text>
        {result?.schema && (
          <Table
            columnConfig={columns}
            data={rows}
            pagination={{ type: 'none' }}
            emptyState={<Text>No key has this visibility.</Text>}
          />
        )}
      </Flex>
    </Box>
  );
}

const keysPage = PageBlueprint.make({
  params: {
    path: '/',
    title: 'Keys',
    icon: <RiKey2Line />,
    routeRef: createRouteRef(),
    loader: async () => <KeysPage />,
  },
});

/** A plugin of its own that uses the API of the config schema plugin. */
export const keysPlugin = createFrontendPlugin({
  pluginId: 'config-keys',
  extensions: [keysPage],
});
