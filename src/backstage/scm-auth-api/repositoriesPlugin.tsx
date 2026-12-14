import {
  createFrontendPlugin,
  createRouteRef,
  PageBlueprint,
  useApi,
} from '@backstage/frontend-plugin-api';
import { scmAuthApiRef, type ScmAuthTokenResponse } from '@backstage/integration-react';
import { Box, Button, Flex, Switch, Text, TextField } from '@backstage/ui';
import { RiGitRepositoryLine } from '@remixicon/react';
import { useState, type FormEvent } from 'react';

function RepositoriesPage() {
  const scmAuthApi = useApi(scmAuthApiRef);
  const [url, setUrl] = useState('https://github.com/acme/shop/blob/main/catalog-info.yaml');
  const [repoWrite, setRepoWrite] = useState(false);
  const [credentials, setCredentials] = useState<ScmAuthTokenResponse>();
  const [error, setError] = useState<string>();

  const getCredentials = async (event: FormEvent) => {
    event.preventDefault();
    setCredentials(undefined);
    setError(undefined);
    try {
      // The plugin doesn't know the provider of the URL. The API finds it by the host, and
      // asks it for a token with the scopes to read, or to read and write.
      setCredentials(await scmAuthApi.getCredentials({ url, additionalScope: { repoWrite } }));
    } catch (failure) {
      // There is no provider for the host, or the user has rejected the login.
      setError(String(failure));
    }
  };

  return (
    <Box p="4">
      <form onSubmit={getCredentials}>
        <Flex direction="column" gap="4" align="start">
          <TextField
            label="URL"
            size="small"
            value={url}
            onChange={setUrl}
            style={{ width: '100%' }}
          />
          <Switch label="Write access (repoWrite)" isSelected={repoWrite} onChange={setRepoWrite} />
          <Button type="submit" size="small" variant="primary">
            Get credentials
          </Button>
          {credentials && (
            <pre
              role="status"
              aria-label="Credentials"
              style={{ margin: 0, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}
            >
              {JSON.stringify(credentials, null, 2)}
            </pre>
          )}
          {error && (
            <Text as="p" color="danger" role="alert">
              {error}
            </Text>
          )}
        </Flex>
      </form>
    </Box>
  );
}

const repositoriesPage = PageBlueprint.make({
  params: {
    path: '/',
    title: 'Repositories',
    icon: <RiGitRepositoryLine />,
    routeRef: createRouteRef(),
    loader: async () => <RepositoriesPage />,
  },
});

export const repositoriesPlugin = createFrontendPlugin({
  pluginId: 'repositories',
  extensions: [repositoriesPage],
});
