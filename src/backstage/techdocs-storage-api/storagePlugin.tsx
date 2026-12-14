import { parseEntityRef } from '@backstage/catalog-model';
import {
  createFrontendPlugin,
  createRouteRef,
  PageBlueprint,
  useApi,
} from '@backstage/frontend-plugin-api';
import { techdocsStorageApiRef, type SyncResult } from '@backstage/plugin-techdocs-react';
import { Box, Button, Flex, Text, TextField } from '@backstage/ui';
import { RiDatabase2Line } from '@remixicon/react';
import { useState, type FormEvent } from 'react';
import { DOCUMENTED } from '../techdocs/inMemoryTechDocs';
import { summarizeDocsPage, type DocsPageSummary } from './summarizeDocsPage';

/** The methods of the API take the three parts of an entity ref. */
const entityRef = parseEntityRef(DOCUMENTED);

interface LoadedPage extends DocsPageSummary {
  /** Where the browser finds the first stylesheet of the page. */
  stylesheetUrl?: string;
}

/** Loads a page of the documentation with `getEntityDocs`. */
function PageLoader() {
  const storageApi = useApi(techdocsStorageApiRef);
  const [path, setPath] = useState('');
  const [page, setPage] = useState<LoadedPage>();
  const [error, setError] = useState<string>();

  const load = async (event: FormEvent) => {
    event.preventDefault();
    setPage(undefined);
    setError(undefined);
    try {
      const summary = summarizeDocsPage(await storageApi.getEntityDocs(entityRef, path));
      // The page links its files relative to itself. The API knows the address for the browser.
      const [stylesheet] = summary.stylesheets;
      const stylesheetUrl =
        stylesheet && (await storageApi.getBaseUrl(stylesheet, entityRef, path));
      setPage({ ...summary, stylesheetUrl });
    } catch (thrown) {
      setError(String(thrown));
    }
  };

  return (
    <form onSubmit={load}>
      <Flex direction="column" gap="2">
        <Flex gap="3" align="end">
          <TextField
            label="Path of the page"
            placeholder="Empty for the first page"
            size="small"
            value={path}
            onChange={setPath}
          />
          <Button type="submit" size="small" variant="primary">
            Load page
          </Button>
        </Flex>
        {page && (
          <Flex direction="column" gap="1" role="group" aria-label="Loaded page">
            <Text as="p">
              The page {page.title} has {page.size} characters of HTML.
            </Text>
            <Text as="p">Headings: {page.headings.join(', ')}</Text>
            <Text as="p">Stylesheet in the page: {page.stylesheets[0]}</Text>
            <Text as="p" style={{ overflowWrap: 'anywhere' }}>
              Stylesheet with getBaseUrl: {page.stylesheetUrl}
            </Text>
          </Flex>
        )}
        {error && (
          <Text as="p" color="danger" role="alert">
            {error}
          </Text>
        )}
      </Flex>
    </form>
  );
}

/** Asks the backend to build the documentation with `syncEntityDocs`. */
function Sync() {
  const storageApi = useApi(techdocsStorageApiRef);
  const [log, setLog] = useState<string[]>([]);
  const [result, setResult] = useState<SyncResult>();

  const sync = async () => {
    setLog([]);
    setResult(undefined);
    // The second parameter gets the lines of the log of the build, while it runs.
    setResult(
      await storageApi.syncEntityDocs(entityRef, (line) => setLog((lines) => [...lines, line])),
    );
  };

  return (
    <Flex direction="column" gap="2" align="start">
      <Button size="small" variant="secondary" onPress={sync}>
        Sync
      </Button>
      {result && (
        <Text as="p" role="status" aria-label="Result of the sync">
          syncEntityDocs returned <code>{result}</code>
          {result === 'cached' && ', there was nothing to build'}.
        </Text>
      )}
      {log.length > 0 && (
        <Flex direction="column" gap="1" role="list" aria-label="Log of the build">
          {log.map((line) => (
            <Text key={line} as="p" variant="body-small" role="listitem">
              {line}
            </Text>
          ))}
        </Flex>
      )}
    </Flex>
  );
}

/** The three methods without an entity. */
function Backend() {
  const storageApi = useApi(techdocsStorageApiRef);
  const [backend, setBackend] = useState<{
    apiOrigin: string;
    storageUrl: string;
    builder: string;
  }>();

  const ask = async () =>
    setBackend({
      apiOrigin: await storageApi.getApiOrigin(),
      storageUrl: await storageApi.getStorageUrl(),
      builder: await storageApi.getBuilder(),
    });

  return (
    <Flex direction="column" gap="2" align="start">
      <Button size="small" variant="secondary" onPress={ask}>
        Show the backend
      </Button>
      {backend && (
        <Flex direction="column" gap="1" role="group" aria-label="Backend">
          <Text as="p">getApiOrigin: {backend.apiOrigin}</Text>
          <Text as="p">getStorageUrl: {backend.storageUrl}</Text>
          <Text as="p">getBuilder: {backend.builder}</Text>
        </Flex>
      )}
    </Flex>
  );
}

function StoragePage() {
  return (
    <Box p="4">
      <Flex direction="column" gap="5">
        <Text as="p">The documentation of {DOCUMENTED}</Text>
        <PageLoader />
        <Sync />
        <Backend />
      </Flex>
    </Box>
  );
}

const storagePage = PageBlueprint.make({
  params: {
    path: '/',
    title: 'Storage',
    icon: <RiDatabase2Line />,
    routeRef: createRouteRef(),
    loader: async () => <StoragePage />,
  },
});

export const storagePlugin = createFrontendPlugin({
  pluginId: 'docs-storage',
  extensions: [storagePage],
});
