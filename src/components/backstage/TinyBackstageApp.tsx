import { useState } from 'react';
import { ConfigReader } from '@backstage/config';
import { createApp } from '@backstage/frontend-defaults';
import {
  ApiBlueprint,
  coreApis,
  createFrontendModule,
  createFrontendPlugin,
  createRouteRef,
  PageBlueprint,
  useAppLocation,
  useRouteRef,
} from '@backstage/frontend-plugin-api';
import { ButtonLink, Card, CardBody, CardHeader, Container, Flex, Text } from '@backstage/ui';
import { RiHome2Line, RiStackLine } from '@remixicon/react';
import { createMemoryAppHistory } from './memoryHistory';
import './styles.css';

export interface TinyBackstageAppProps {
  title: string;
  initialPath: string;
}

const homeRouteRef = createRouteRef();
const componentsRouteRef = createRouteRef();

const components = [
  { name: 'website', type: 'Website', owner: 'team-web' },
  { name: 'orders-api', type: 'Service', owner: 'team-orders' },
  { name: 'design-system', type: 'Library', owner: 'team-web' },
];

function HomePage({ title }: { title: string }) {
  const componentsLink = useRouteRef(componentsRouteRef);
  const { pathname } = useAppLocation();

  return (
    <Container>
      <Flex direction="column" gap="4" align="start">
        <Text variant="title-small">Welcome to {title}!</Text>
        <Text>
          This app keeps its own location in memory. It is currently at <code>{pathname}</code>.
        </Text>
        <ButtonLink href={componentsLink?.() ?? '/'}>Browse components</ButtonLink>
      </Flex>
    </Container>
  );
}

function ComponentsPage() {
  return (
    <Container>
      <Flex direction="column" gap="3">
        {components.map((component) => (
          <Card key={component.name}>
            <CardHeader>
              <Text weight="bold">{component.name}</Text>
            </CardHeader>
            <CardBody>
              <Text color="secondary">
                {component.type} · owned by {component.owner}
              </Text>
            </CardBody>
          </Card>
        ))}
      </Flex>
    </Container>
  );
}

function createTinyApp({ title, initialPath }: TinyBackstageAppProps) {
  const tinyPlugin = createFrontendPlugin({
    pluginId: 'tiny',
    extensions: [
      PageBlueprint.make({
        name: 'home',
        params: {
          path: '/',
          title: 'Home',
          icon: <RiHome2Line />,
          routeRef: homeRouteRef,
          loader: async () => <HomePage title={title} />,
        },
      }),
      PageBlueprint.make({
        name: 'components',
        params: {
          path: '/components',
          title: 'Components',
          icon: <RiStackLine />,
          routeRef: componentsRouteRef,
          loader: async () => <ComponentsPage />,
        },
      }),
    ],
  });

  // Replaces the default history, which reads and writes the URL of the browser.
  const memoryHistoryModule = createFrontendModule({
    pluginId: 'app',
    extensions: [
      ApiBlueprint.make({
        name: 'app-history',
        params: (defineParams) =>
          defineParams({
            api: coreApis.appHistory,
            deps: {},
            factory: () => createMemoryAppHistory(initialPath),
          }),
      }),
    ],
  });

  return createApp({
    features: [tinyPlugin, memoryHistoryModule],
    advanced: {
      // The default loader expects the config that the Backstage CLI injects at build time.
      configLoader: async () => ({
        config: new ConfigReader({
          app: {
            title,
            baseUrl: window.location.origin,
            // No sign-in page, everyone is a guest.
            extensions: [{ 'sign-in-page:app': false }],
          },
          backend: { baseUrl: window.location.origin },
        }),
      }),
    },
  });
}

export default function TinyBackstageApp(props: TinyBackstageAppProps) {
  const [root] = useState(() => createTinyApp(props).createRoot());

  return root;
}
