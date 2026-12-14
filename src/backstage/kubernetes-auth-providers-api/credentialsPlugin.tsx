import type { Entity } from '@backstage/catalog-model';
import {
  createFrontendPlugin,
  createRouteRef,
  PageBlueprint,
  useApi,
} from '@backstage/frontend-plugin-api';
import { kubernetesAuthProvidersApiRef } from '@backstage/plugin-kubernetes-react';
import { Box, Button, Flex, Text } from '@backstage/ui';
import { RiKey2Line } from '@remixicon/react';
import { useEffect, useState } from 'react';
import { clusters, credentialsOf, decorateRequest, type ClusterCredentials } from './clusterAuth';

/** The backend reads the annotations of the entity, the auth providers don't look at it. */
const entity: Entity = {
  apiVersion: 'backstage.io/v1alpha1',
  kind: 'Component',
  metadata: { name: 'shop-api', annotations: { 'backstage.io/kubernetes-id': 'shop-api' } },
};

function CredentialsPage() {
  const authProvidersApi = useApi(kubernetesAuthProvidersApiRef);
  const [credentials, setCredentials] = useState<ClusterCredentials[]>([]);
  const [request, setRequest] = useState<{ auth?: string; error?: string }>();

  useEffect(() => {
    credentialsOf(authProvidersApi, clusters).then(setCredentials);
  }, [authProvidersApi]);

  const decorate = async () => {
    try {
      const body = await decorateRequest(authProvidersApi, clusters, entity);
      setRequest({ auth: JSON.stringify(body.auth ?? {}, null, 2) });
    } catch (error) {
      // One provider that fails is enough, there is no request then.
      setRequest({ error: String(error) });
    }
  };

  return (
    <Box p="4">
      <Flex direction="column" gap="4">
        <Flex direction="column" gap="3" role="list" aria-label="Clusters">
          {credentials.map(({ cluster, provider, token, error }) => (
            <Flex key={cluster} direction="column" gap="1" role="listitem" aria-label={cluster}>
              <Text weight="bold">
                {cluster}, auth provider <code>{provider}</code>
              </Text>
              {token && (
                <Text variant="body-small" style={{ wordBreak: 'break-all' }}>
                  <code>{token}</code>
                </Text>
              )}
              {error && (
                <Text variant="body-small" color="danger">
                  {error}
                </Text>
              )}
              {!token && !error && (
                <Text variant="body-small" color="secondary">
                  No token, the backend signs in
                </Text>
              )}
            </Flex>
          ))}
        </Flex>
        <Box>
          <Button size="small" variant="primary" onPress={decorate}>
            Decorate a request
          </Button>
        </Box>
        {request?.auth && (
          <pre aria-label="Auth of the request" style={{ margin: 0, fontSize: 12 }}>
            {request.auth}
          </pre>
        )}
        {request?.error && (
          <Text as="p" color="danger" role="alert">
            {request.error}
          </Text>
        )}
      </Flex>
    </Box>
  );
}

const credentialsPage = PageBlueprint.make({
  params: {
    path: '/',
    title: 'Cluster credentials',
    icon: <RiKey2Line />,
    routeRef: createRouteRef(),
    loader: async () => <CredentialsPage />,
  },
});

export const credentialsPlugin = createFrontendPlugin({
  pluginId: 'cluster-credentials',
  extensions: [credentialsPage],
});
