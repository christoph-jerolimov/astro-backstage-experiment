import {
  coreApis,
  createFrontendPlugin,
  createRouteRef,
  PageBlueprint,
  useApi,
} from '@backstage/frontend-plugin-api';
import { Box, Button, Flex, Select, Text, TextField } from '@backstage/ui';
import { RiStore2Line } from '@remixicon/react';
import { useState, type FormEvent } from 'react';
import { methods, readConfig, type Method, type ReadResult } from './readConfig';

function ShopPage() {
  // The config API is created before the first extension, a component can read it at once.
  const configApi = useApi(coreApis.config);

  // A required value: the method throws when the key is missing.
  const name = configApi.getString('shop.name');
  // An optional value has `undefined` for a missing key, the code has the default.
  const currency = configApi.getOptionalString('shop.currency') ?? 'EUR';
  const tables = configApi.getOptionalNumber('shop.tables') ?? 0;
  // A list of objects: every item is a config of its own, with keys relative to the item.
  const products = configApi.getOptionalConfigArray('shop.products') ?? [];

  return (
    <Box p="4">
      <Flex direction="column" gap="4">
        <Text as="p" role="status">
          {name} has {tables} tables and takes {currency}.
        </Text>
        <Flex direction="column" gap="1" role="list" aria-label="Products">
          {products.map((product) => (
            <Text key={product.getString('name')} as="p" role="listitem">
              {product.getString('name')}: {product.getNumber('price').toFixed(2)} {currency}
              {product.getOptionalBoolean('soldOut') && ' (sold out)'}
            </Text>
          ))}
        </Flex>
        <ConfigReaderForm />
      </Flex>
    </Box>
  );
}

/** Calls a method of the config API with the key that the reader enters. */
function ConfigReaderForm() {
  const configApi = useApi(coreApis.config);
  const [method, setMethod] = useState<Method>('getString');
  const [key, setKey] = useState('shop.name');
  const [result, setResult] = useState<ReadResult>();

  const read = (event: FormEvent) => {
    event.preventDefault();
    setResult(readConfig(configApi, method, key));
  };

  return (
    <form onSubmit={read}>
      <Flex direction="column" gap="3">
        <Flex gap="3" align="end">
          <Select
            label="Method"
            size="small"
            options={methods.map((value) => ({ value, label: value }))}
            value={method}
            onChange={(value) => setMethod(value as Method)}
          />
          <TextField label="Key" size="small" value={key} onChange={setKey} />
          <Button type="submit" size="small" variant="primary">
            Read
          </Button>
        </Flex>
        {result?.value !== undefined && (
          <Text as="p" role="status" aria-label="Result">
            <code>{result.value}</code>
          </Text>
        )}
        {result?.error && (
          <Text as="p" color="danger" role="alert">
            {result.error}
          </Text>
        )}
      </Flex>
    </form>
  );
}

const shopPage = PageBlueprint.make({
  params: {
    path: '/',
    title: 'Shop',
    icon: <RiStore2Line />,
    routeRef: createRouteRef(),
    loader: async () => <ShopPage />,
  },
});

export const shopPlugin = createFrontendPlugin({
  pluginId: 'shop',
  extensions: [shopPage],
});
