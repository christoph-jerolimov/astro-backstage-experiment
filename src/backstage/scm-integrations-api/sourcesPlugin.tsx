import {
  createFrontendPlugin,
  createRouteRef,
  PageBlueprint,
  useApi,
} from '@backstage/frontend-plugin-api';
import { ScmIntegrationIcon, scmIntegrationsApiRef } from '@backstage/integration-react';
import { Box, Button, Flex, Text, TextField } from '@backstage/ui';
import { RiGitRepositoryLine } from '@remixicon/react';
import { useState, type FormEvent } from 'react';
import { describeUrl, type UrlDescription } from './describeUrl';

function SourcesPage() {
  // The app creates the registry once, from the `integrations` key of its config.
  const scmIntegrations = useApi(scmIntegrationsApiRef);

  return (
    <Box p="4">
      <Flex direction="column" gap="4">
        <Flex direction="column" gap="1" role="list" aria-label="Integrations">
          {/* All integrations. `scmIntegrations.github.list()` has the ones of one type. */}
          {scmIntegrations.list().map((integration) => (
            <Flex key={`${integration.type}/${integration.title}`} gap="2" role="listitem">
              <ScmIntegrationIcon type={integration.type} />
              <Text>
                {integration.type}: {integration.title}
              </Text>
            </Flex>
          ))}
        </Flex>
        <UrlForm />
      </Flex>
    </Box>
  );
}

/** Asks the registry about the URL of a file, and about a path next to that file. */
function UrlForm() {
  const scmIntegrations = useApi(scmIntegrationsApiRef);
  const [url, setUrl] = useState('https://ghe.example.com/acme/shop/blob/main/catalog-info.yaml');
  const [path, setPath] = useState('./docs/index.md');
  const [line, setLine] = useState('');
  const [result, setResult] = useState<UrlDescription>();

  const resolve = (event: FormEvent) => {
    event.preventDefault();
    const lineNumber = Number(line) || undefined;
    setResult(describeUrl(scmIntegrations, { url, path, lineNumber }));
  };

  return (
    <form onSubmit={resolve}>
      <Flex direction="column" gap="3">
        <TextField label="URL of a file" size="small" value={url} onChange={setUrl} />
        <Flex gap="3" align="end">
          <TextField label="Path" size="small" value={path} onChange={setPath} />
          <TextField label="Line" size="small" value={line} onChange={setLine} />
          <Button type="submit" size="small" variant="primary">
            Resolve
          </Button>
        </Flex>
        {result && (
          <Flex direction="column" gap="1">
            <Text as="p" role="status" aria-label="Integration">
              byUrl: {result.integration ?? 'no integration'}
            </Text>
            <Text as="p" role="status" aria-label="Edit URL">
              resolveEditUrl: <code>{result.editUrl}</code>
            </Text>
            {result.resolvedUrl && (
              <Text as="p" role="status" aria-label="Resolved URL">
                resolveUrl: <code>{result.resolvedUrl}</code>
              </Text>
            )}
            {result.error && (
              <Text as="p" color="danger" role="alert">
                resolveUrl: {result.error}
              </Text>
            )}
          </Flex>
        )}
      </Flex>
    </form>
  );
}

const sourcesPage = PageBlueprint.make({
  params: {
    path: '/',
    title: 'Sources',
    icon: <RiGitRepositoryLine />,
    routeRef: createRouteRef(),
    loader: async () => <SourcesPage />,
  },
});

export const sourcesPlugin = createFrontendPlugin({
  pluginId: 'sources',
  extensions: [sourcesPage],
});
