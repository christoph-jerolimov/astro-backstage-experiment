import {
  coreApis,
  createFrontendPlugin,
  createRouteRef,
  PageBlueprint,
  useApi,
} from '@backstage/frontend-plugin-api';
import { Box, Button, Flex, Text, TextField } from '@backstage/ui';
import { RiSendPlaneLine } from '@remixicon/react';
import { useState, type FormEvent } from 'react';
import type { Arrived } from './memoryNetwork';

interface Answer {
  status: string;
  arrived: Arrived;
}

function RequestsPage() {
  const fetchApi = useApi(coreApis.fetch);
  const [url, setUrl] = useState('plugin://echo/hello?name=ada');
  const [answer, setAnswer] = useState<Answer>();
  const [error, setError] = useState<string>();

  const send = async (event: FormEvent) => {
    event.preventDefault();
    setAnswer(undefined);
    setError(undefined);
    try {
      // The same call as with the `fetch` of the browser. The plugin has no token, and no
      // address of a backend.
      const response = await fetchApi.fetch(url);
      // A status like 404 is an answer and not an error, the plugin checks `response.ok`.
      const status = `${response.status} ${response.ok ? 'OK' : response.statusText}`;
      setAnswer({ status, arrived: await response.json() });
    } catch (thrown) {
      setError(String(thrown));
    }
  };

  return (
    <Box p="4">
      <form onSubmit={send}>
        <Flex direction="column" gap="3">
          <Flex gap="3" align="end">
            <Box style={{ flex: 1, maxWidth: '28rem' }}>
              <TextField label="URL" size="small" value={url} onChange={setUrl} />
            </Box>
            <Button type="submit" size="small" variant="primary">
              Fetch
            </Button>
          </Flex>
          {answer && (
            <Flex direction="column" gap="1" role="status" aria-label="What the network got">
              <Text as="p">
                The network got <code>{`${answer.arrived.method} ${answer.arrived.url}`}</code>
              </Text>
              <Text as="p">
                {answer.arrived.authorization ? (
                  <code>Authorization: {answer.arrived.authorization}</code>
                ) : (
                  'It had no Authorization header.'
                )}
              </Text>
              <Text as="p">The answer has the status {answer.status}.</Text>
            </Flex>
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

const requestsPage = PageBlueprint.make({
  params: {
    path: '/',
    title: 'Requests',
    icon: <RiSendPlaneLine />,
    routeRef: createRouteRef(),
    loader: async () => <RequestsPage />,
  },
});

export const requestsPlugin = createFrontendPlugin({
  pluginId: 'requests',
  extensions: [requestsPage],
});
