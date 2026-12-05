import {
  ApiBlueprint,
  createApiRef,
  createFrontendPlugin,
  createRouteRef,
  PageBlueprint,
  useApi,
  useAppLocation,
} from '@backstage/frontend-plugin-api';
import { Box, Flex, Text, TextField } from '@backstage/ui';
import { RiHand, RiInformationLine } from '@remixicon/react';
import { useState } from 'react';

export interface GreetingApi {
  greet(name: string): string;
}

export const greetingApiRef = createApiRef<GreetingApi>().with({
  id: 'greeting',
  pluginId: 'greeter',
});

/** A utility API extension, pages get its implementation with `useApi(greetingApiRef)`. */
const greetingApi = ApiBlueprint.make({
  params: (defineParams) =>
    defineParams({
      api: greetingApiRef,
      deps: {},
      factory: () => ({
        greet: (name: string) => `Hello, ${name.trim() || 'stranger'}!`,
      }),
    }),
});

function GreeterPage() {
  const greetingApi = useApi(greetingApiRef);
  const [name, setName] = useState('');
  return (
    <Box p="4">
      <Flex direction="column" gap="4">
        <TextField label="Your name" value={name} onChange={setName} />
        <Text as="p" variant="title-small" role="status">
          {greetingApi.greet(name)}
        </Text>
      </Flex>
    </Box>
  );
}

function AboutPage() {
  const { pathname } = useAppLocation();
  return (
    <Box p="4">
      <Text as="p">
        This page is rendered by the app at <code>{pathname}</code>. The location is kept in memory,
        the address bar of the browser still shows the URL of the blog post.
      </Text>
    </Box>
  );
}

/**
 * A page extension. Every page with a route ref and an icon is listed in the navigation of
 * the app.
 */
const greeterPage = PageBlueprint.make({
  params: {
    path: '/',
    title: 'Greeter',
    icon: <RiHand />,
    routeRef: createRouteRef(),
    loader: async () => <GreeterPage />,
  },
});

const aboutPage = PageBlueprint.make({
  name: 'about',
  params: {
    path: '/about',
    title: 'About',
    icon: <RiInformationLine />,
    routeRef: createRouteRef(),
    loader: async () => <AboutPage />,
  },
});

export const greeterPlugin = createFrontendPlugin({
  pluginId: 'greeter',
  extensions: [greetingApi, greeterPage, aboutPage],
});
