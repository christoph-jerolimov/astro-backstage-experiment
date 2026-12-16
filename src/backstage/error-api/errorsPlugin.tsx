import {
  coreApis,
  createFrontendPlugin,
  createRouteRef,
  PageBlueprint,
  useApi,
} from '@backstage/frontend-plugin-api';
import { Box, Button, Checkbox, Flex, Select, Text, TextField } from '@backstage/ui';
import { RiErrorWarningLine } from '@remixicon/react';
import { useEffect, useState, type FormEvent } from 'react';

const names = ['Error', 'TypeError', 'AbortError'];

interface Heard {
  name: string;
  message: string;
  hidden: boolean;
}

/** Listens to the error API, as long as the component is in the page. */
function useHeardErrors(): Heard[] {
  const errorApi = useApi(coreApis.error);
  const [heard, setHeard] = useState<Heard[]>([]);

  useEffect(() => {
    // The observable has every error that is posted from now on, the hidden ones too.
    const subscription = errorApi.error$().subscribe(({ error, context }) => {
      const { name, message } = error;
      setHeard((earlier) => [...earlier, { name, message, hidden: context?.hidden ?? false }]);
    });
    return () => subscription.unsubscribe();
  }, [errorApi]);

  return heard;
}

function ErrorsPage() {
  const errorApi = useApi(coreApis.error);
  const heard = useHeardErrors();
  const [message, setMessage] = useState('The export failed');
  const [name, setName] = useState(names[0]);
  const [hidden, setHidden] = useState(false);

  const post = (event: FormEvent) => {
    event.preventDefault();
    // The API takes any object with a name and a message. An `Error` is one.
    const error = Object.assign(new Error(message), { name });
    // Without a context the app shows the error to the user. `hidden` is for an error that
    // the page shows itself, or that no user has to see.
    errorApi.post(error, hidden ? { hidden: true } : undefined);
  };

  return (
    <Box p="4">
      <Flex direction="column" gap="4">
        <form onSubmit={post}>
          <Flex direction="column" gap="3">
            <Flex gap="3" align="end">
              <Select
                label="Name"
                size="small"
                options={names.map((value) => ({ value, label: value }))}
                value={name}
                onChange={(value) => setName(String(value))}
              />
              <TextField label="Message" size="small" value={message} onChange={setMessage} />
              <Button type="submit" size="small" variant="primary">
                Post the error
              </Button>
            </Flex>
            <Checkbox isSelected={hidden} onChange={setHidden}>
              Hidden
            </Checkbox>
          </Flex>
        </form>
        <Text as="p" weight="bold">
          What error$() delivered
        </Text>
        {heard.length === 0 ? (
          <Text as="p" role="status">
            No error so far.
          </Text>
        ) : (
          <ol aria-label="What error$() delivered" style={{ margin: 0, paddingLeft: '1.5rem' }}>
            {heard.map((error, index) => (
              <li key={index}>
                <Text as="span">
                  {error.name}: {error.message}
                  {error.hidden && ' (hidden)'}
                </Text>
              </li>
            ))}
          </ol>
        )}
      </Flex>
    </Box>
  );
}

export const errorsPlugin = createFrontendPlugin({
  pluginId: 'errors',
  extensions: [
    PageBlueprint.make({
      params: {
        path: '/',
        title: 'Errors',
        icon: <RiErrorWarningLine />,
        routeRef: createRouteRef(),
        loader: async () => <ErrorsPage />,
      },
    }),
  ],
});
