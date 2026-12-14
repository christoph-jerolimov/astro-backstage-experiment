import {
  createFrontendPlugin,
  createRouteRef,
  PageBlueprint,
  PluginWrapperBlueprint,
} from '@backstage/frontend-plugin-api';
import { Box, Button, Flex, Text } from '@backstage/ui';
import { RiAddLine, RiCalculatorLine } from '@remixicon/react';
import { createContext, useContext, useState, type ReactNode } from 'react';

interface Counter {
  count: number;
  add(): void;
}

const CounterContext = createContext<Counter | undefined>(undefined);

/** The app calls the hook in one place, all wrappers of the plugin get its value. */
function useCounterValue(): Counter {
  const [count, setCount] = useState(0);
  return { count, add: () => setCount((current) => current + 1) };
}

function CounterProvider({ value, children }: { value: Counter; children: ReactNode }) {
  return <CounterContext.Provider value={value}>{children}</CounterContext.Provider>;
}

/** A component of the plugin that needs the context of the wrapper. */
export function CounterPanel() {
  const counter = useContext(CounterContext);
  if (!counter) {
    return (
      <Text as="p" role="status" aria-label="Counter" color="danger">
        No counter: the panel is outside of the wrapper.
      </Text>
    );
  }
  return (
    <Flex align="center" gap="3">
      <Text as="p" role="status" aria-label="Counter">
        The count is {counter.count}.
      </Text>
      <Button size="small" variant="secondary" iconStart={<RiAddLine />} onPress={counter.add}>
        Add one
      </Button>
    </Flex>
  );
}

/** What a plugin uses: the blueprint. The app passes the wrapper to the plugin wrapper API. */
const counterWrapper = PluginWrapperBlueprint.make({
  params: (defineParams) =>
    defineParams({
      loader: async () => ({
        component: CounterProvider,
        useWrapperValue: useCounterValue,
      }),
    }),
});

/** The page is an extension of the plugin: its `ExtensionBoundary` adds the wrapper. */
const counterPage = PageBlueprint.make({
  params: {
    path: '/',
    title: 'Counter',
    icon: <RiCalculatorLine />,
    routeRef: createRouteRef(),
    loader: async () => (
      <Box p="4">
        <CounterPanel />
      </Box>
    ),
  },
});

export const counterPlugin = createFrontendPlugin({
  pluginId: 'counter',
  extensions: [counterWrapper, counterPage],
});
