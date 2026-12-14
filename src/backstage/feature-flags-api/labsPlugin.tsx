import {
  coreApis,
  createFrontendPlugin,
  createRouteRef,
  FeatureFlagState,
  PageBlueprint,
  useApi,
} from '@backstage/frontend-plugin-api';
import { Box, Button, Flex, Switch, Text, TextField } from '@backstage/ui';
import { RiFlaskLine } from '@remixicon/react';
import { useReducer, useState, type FormEvent } from 'react';

const { Active, None } = FeatureFlagState;

/** A part of the page that asks for two flags, every time it renders. */
function Greeting() {
  const featureFlagsApi = useApi(coreApis.featureFlags);
  const friendly = featureFlagsApi.isActive('labs-greeting');
  const stats = featureFlagsApi.isActive('labs-stats');
  return (
    <Text as="p" role="status" aria-label="Greeting">
      {friendly ? 'Good to see you in the labs!' : 'Welcome to the labs.'}
      {stats && ' Three experiments run right now.'}
    </Text>
  );
}

export function LabsPage() {
  const featureFlagsApi = useApi(coreApis.featureFlags);
  // The API has no event for a change. The page renders again after its own calls.
  const [, changed] = useReducer((count: number) => count + 1, 0);
  const flags = featureFlagsApi.getRegisteredFlags();

  return (
    <Box p="4">
      <Flex direction="column" gap="4" align="start">
        <Greeting />
        <Flex direction="column" gap="2" role="group" aria-label="Registered flags">
          {flags.map((flag) => (
            <Switch
              key={flag.name}
              label={`${flag.name}, of ${flag.pluginId}: ${flag.description ?? 'no description'}`}
              isSelected={featureFlagsApi.isActive(flag.name)}
              onChange={(active) => {
                // With `merge` the other flags stay as they are.
                featureFlagsApi.save({
                  states: { [flag.name]: active ? Active : None },
                  merge: true,
                });
                changed();
              }}
            />
          ))}
        </Flex>
        <Flex gap="2">
          <Button
            size="small"
            variant="secondary"
            onPress={() => {
              // Without `merge` the states replace all that was saved before.
              featureFlagsApi.save({ states: { 'labs-greeting': Active } });
              changed();
            }}
          >
            Only the greeting
          </Button>
          <Button
            size="small"
            variant="secondary"
            onPress={() => {
              featureFlagsApi.save({ states: {} });
              changed();
            }}
          >
            All off
          </Button>
        </Flex>
        <RegisterForm onRegistered={changed} />
      </Flex>
    </Box>
  );
}

/** Registers a flag while the app runs, and shows what the API says about its name. */
function RegisterForm({ onRegistered }: { onRegistered: () => void }) {
  const featureFlagsApi = useApi(coreApis.featureFlags);
  const [name, setName] = useState('labs-beta');
  const [error, setError] = useState<string>();

  const register = (event: FormEvent) => {
    event.preventDefault();
    try {
      featureFlagsApi.registerFlag({ name, pluginId: 'labs', description: 'From the form' });
      setError(undefined);
      onRegistered();
    } catch (thrown) {
      setError(String(thrown));
    }
  };

  return (
    <form onSubmit={register}>
      <Flex direction="column" gap="3">
        <Flex gap="3" align="end">
          <TextField label="Name of a flag" size="small" value={name} onChange={setName} />
          <Button type="submit" size="small" variant="primary">
            Register
          </Button>
        </Flex>
        {error && (
          <Text as="p" color="danger" role="alert">
            {error}
          </Text>
        )}
      </Flex>
    </form>
  );
}

const labsPage = PageBlueprint.make({
  params: {
    path: '/',
    title: 'Labs',
    icon: <RiFlaskLine />,
    routeRef: createRouteRef(),
    loader: async () => <LabsPage />,
  },
});

export const labsPlugin = createFrontendPlugin({
  pluginId: 'labs',
  // The app registers these flags with the API, a plugin doesn't call `registerFlag` for them.
  featureFlags: [
    { name: 'labs-greeting', description: 'A friendly greeting' },
    { name: 'labs-stats', description: 'The number of experiments' },
  ],
  extensions: [labsPage],
});

/** A plugin of another team. Its flag has no description, which is optional. */
export const reportsPlugin = createFrontendPlugin({
  pluginId: 'reports',
  featureFlags: [{ name: 'reports-export' }],
});
