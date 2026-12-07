import {
  coreApis,
  createFrontendPlugin,
  PageBlueprint,
  SubPageBlueprint,
  useApi,
} from '@backstage/frontend-plugin-api';
import { Alert, Box, Button, Flex, Text } from '@backstage/ui';
import { RiRocketLine } from '@remixicon/react';
import { useCallback, useEffect, useState } from 'react';
import { deployApiRef, type Service } from './deployApi';

/** Loads the services, and keeps the error of a failed request for the page. */
function useServices() {
  const deployApi = useApi(deployApiRef);
  const errorApi = useApi(coreApis.error);
  const [state, setState] = useState<{ services?: Service[]; error?: Error }>({});

  const load = useCallback(() => {
    setState({});
    deployApi.listServices().then(
      (services) => setState({ services }),
      (error: Error) => {
        setState({ error });
        // The page shows this error itself. `hidden` reports it to the app without a
        // second message for the user: a collector of errors still gets it.
        errorApi.post(error, { hidden: true });
      },
    );
  }, [deployApi, errorApi]);

  useEffect(load, [load]);
  return { ...state, load };
}

/**
 * The details of a service. This component has a bug: it expects a release for every
 * service, and one service was never released.
 */
function ReleaseDetails({ service }: { service: Service }) {
  return (
    <Text as="p">
      Version {service.lastRelease!.version} of {service.title} was released by{' '}
      {service.lastRelease!.by}.
    </Text>
  );
}

export function DeployPage() {
  const deployApi = useApi(deployApiRef);
  const toastApi = useApi(coreApis.toast);
  const errorApi = useApi(coreApis.error);
  const { services, error, load } = useServices();
  const [details, setDetails] = useState<Service>();

  const deploy = async (service: Service) => {
    try {
      const version = await deployApi.deploy(service.name);
      // The answer to an action of the user: a toast that goes away on its own.
      toastApi.post({
        title: `${service.title} is deployed`,
        description: `Version ${version} is in production.`,
        status: 'success',
        timeout: 8000,
      });
      load();
    } catch (failure) {
      // A failed action: the toast stays until the user closes it.
      toastApi.post({
        title: `${service.title} was not deployed`,
        description: (failure as Error).message,
        status: 'danger',
      });
      errorApi.post(failure as Error, { hidden: true });
    }
  };

  const sync = () => {
    toastApi.post({ title: 'The sync runs in the background', status: 'info', timeout: 3000 });
    // Nobody waits for this promise, and no part of the page belongs to it. The error
    // API is the place for its failure: the app shows the error to the user.
    deployApi.sync().then(
      (count) => toastApi.post({ title: `The sync is done: ${count} services`, timeout: 8000 }),
      (failure: Error) => errorApi.post(new Error(`The sync failed: ${failure.message}`)),
    );
  };

  const forgetfulSync = () => {
    // A mistake: this promise has no handler for a failure. The app catches such a
    // promise as its last resort, and shows the message of the error as it is.
    void deployApi
      .sync()
      .then((count) =>
        toastApi.post({ title: `The sync is done: ${count} services`, timeout: 8000 }),
      );
  };

  return (
    <Flex direction="column" gap="4" p="4">
      {error && (
        // A failed request for the content of the page: the error is where the content
        // would be, with a way out.
        <Alert
          status="danger"
          icon
          title="The services are not available"
          description={error.message}
          customActions={
            <Button size="small" variant="secondary" onPress={load}>
              Try again
            </Button>
          }
        />
      )}
      {services && (
        <ul aria-label="Services" style={{ margin: 0, padding: 0, listStyle: 'none' }}>
          {services.map((service) => (
            <li key={service.name} style={{ padding: '6px 0' }}>
              <Flex align="center" gap="3">
                <Text as="span" weight="bold" style={{ minWidth: 150 }}>
                  {service.title}
                </Text>
                <Text as="span" style={{ minWidth: 110 }}>
                  {service.lastRelease ? `Version ${service.lastRelease.version}` : 'No release'}
                </Text>
                <Button
                  size="small"
                  variant="primary"
                  aria-label={`Deploy ${service.title}`}
                  onPress={() => deploy(service)}
                >
                  Deploy
                </Button>
                <Button
                  size="small"
                  variant="secondary"
                  aria-label={`Details of ${service.title}`}
                  onPress={() => setDetails(service)}
                >
                  Details
                </Button>
              </Flex>
            </li>
          ))}
        </ul>
      )}
      {details && (
        <Box aria-label="Details" role="region">
          <ReleaseDetails service={details} />
        </Box>
      )}
      <Flex gap="3">
        <Button variant="secondary" onPress={sync}>
          Sync with the catalog
        </Button>
        <Button variant="secondary" onPress={forgetfulSync}>
          Sync without a catch
        </Button>
      </Flex>
    </Flex>
  );
}

function HistoryPage() {
  return (
    <Box p="4">
      <Text as="p">Yesterday: Shop API, version 42. Last week: Shop frontend, version 128.</Text>
    </Box>
  );
}

export const deployPlugin = createFrontendPlugin({
  pluginId: 'deploy',
  title: 'Deploy',
  icon: <RiRocketLine />,
  extensions: [
    // A page without a loader shows its sub-pages as tabs.
    PageBlueprint.make({
      params: { path: '/deploy', title: 'Deploy' },
    }),
    // Every sub-page is an extension, and every extension has an error boundary.
    SubPageBlueprint.make({
      name: 'services',
      params: { path: 'services', title: 'Services', loader: async () => <DeployPage /> },
    }),
    SubPageBlueprint.make({
      name: 'history',
      params: { path: 'history', title: 'History', loader: async () => <HistoryPage /> },
    }),
  ],
});
