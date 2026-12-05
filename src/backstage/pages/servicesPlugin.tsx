import {
  createFrontendPlugin,
  createRouteRef,
  PageBlueprint,
  useAppLocation,
  useRouteRef,
  useRouteRefParams,
} from '@backstage/frontend-plugin-api';
import { Box, Flex, Link, Text } from '@backstage/ui';
import { RiInformationLine, RiServerLine } from '@remixicon/react';

const services = [
  { name: 'orders', owner: 'team-orders', description: 'Accepts and tracks orders.' },
  { name: 'payments', owner: 'team-checkout', description: 'Charges credit cards.' },
  { name: 'search', owner: 'team-discovery', description: 'Finds products by name.' },
];

/** Route refs are the addresses of pages. The paths are only known to the page extensions. */
const servicesRouteRef = createRouteRef();
const serviceRouteRef = createRouteRef({ params: ['name'] });
const aboutRouteRef = createRouteRef();

function ServicesPage() {
  // Returns a function that creates the path of the page, with the parameters of its route.
  const serviceLink = useRouteRef(serviceRouteRef);
  return (
    <Box p="4">
      <Flex direction="column" gap="2" role="list" aria-label="Services">
        {services.map((service) => (
          <Flex key={service.name} gap="2" role="listitem">
            <Link href={serviceLink?.({ name: service.name }) ?? '/'}>{service.name}</Link>
            <Text color="secondary">{service.description}</Text>
          </Flex>
        ))}
      </Flex>
    </Box>
  );
}

function ServicePage() {
  const { name } = useRouteRefParams(serviceRouteRef);
  const servicesLink = useRouteRef(servicesRouteRef);
  const service = services.find((candidate) => candidate.name === name);
  return (
    <Box p="4">
      <Flex direction="column" gap="2">
        <Text as="p" variant="title-small" role="status">
          {service
            ? `${service.name} is owned by ${service.owner}.`
            : `There is no ${name} service.`}
        </Text>
        <Link href={servicesLink?.() ?? '/'}>All services</Link>
      </Flex>
    </Box>
  );
}

function AboutPage() {
  const { pathname } = useAppLocation();
  return (
    <Box p="4">
      <Text as="p">
        This page has no header and fills the whole content area of the app. Its path is{' '}
        <code>{pathname}</code>, the plugin only knows it by its route ref.
      </Text>
    </Box>
  );
}

/** The page at the root path. With a route ref and an icon, the app adds it to its navigation. */
const servicesPage = PageBlueprint.make({
  params: {
    path: '/',
    title: 'Services',
    icon: <RiServerLine />,
    routeRef: servicesRouteRef,
    // The component of a page is loaded when the page is opened for the first time.
    loader: async () => <ServicesPage />,
  },
});

/** A page with a parameter in its path, and without an icon: it is not part of the navigation. */
const servicePage = PageBlueprint.make({
  name: 'service',
  params: {
    path: '/services/:name',
    title: 'Service',
    routeRef: serviceRouteRef,
    loader: async () => <ServicePage />,
  },
});

/** `noHeader` removes the header with the title, the page renders everything on its own. */
const aboutPage = PageBlueprint.make({
  name: 'about',
  params: {
    path: '/about',
    title: 'About',
    icon: <RiInformationLine />,
    routeRef: aboutRouteRef,
    noHeader: true,
    loader: async () => <AboutPage />,
  },
});

export const servicesPlugin = createFrontendPlugin({
  pluginId: 'services',
  extensions: [servicesPage, servicePage, aboutPage],
});
