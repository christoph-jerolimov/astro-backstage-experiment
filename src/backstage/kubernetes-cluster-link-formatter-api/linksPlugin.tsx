import {
  createFrontendPlugin,
  createRouteRef,
  PageBlueprint,
  useApi,
} from '@backstage/frontend-plugin-api';
import { kubernetesClusterLinkFormatterApiRef } from '@backstage/plugin-kubernetes-react';
import { Box, Flex, Select, Text } from '@backstage/ui';
import { RiExternalLinkLine } from '@remixicon/react';
import { useEffect, useState } from 'react';
import { clusters, objects } from './clusters';
import { formatLinks, type ClusterLink } from './formatLinks';

const label = (object: (typeof objects)[number]) => `${object.kind} ${object.name}`;

function LinksPage() {
  const formatterApi = useApi(kubernetesClusterLinkFormatterApiRef);
  const [selected, setSelected] = useState(label(objects[0]));
  const [links, setLinks] = useState<ClusterLink[]>([]);

  useEffect(() => {
    let active = true;
    const object = objects.find((one) => label(one) === selected) ?? objects[0];
    // The method is async: a formatter may ask another API, like the one for GKE does.
    formatLinks(formatterApi, clusters, object).then((result) => {
      if (active) setLinks(result);
    });
    return () => {
      active = false;
    };
  }, [formatterApi, selected]);

  return (
    <Box p="4">
      <Flex direction="column" gap="4">
        <Select
          label="Object"
          size="small"
          options={objects.map((object) => ({ value: label(object), label: label(object) }))}
          value={selected}
          onChange={(value) => setSelected(String(value))}
        />
        <Flex direction="column" gap="3" role="list" aria-label="Links">
          {links.map(({ cluster, dashboardApp, link, error }) => (
            <Flex key={cluster} direction="column" gap="1" role="listitem" aria-label={cluster}>
              <Text weight="bold">
                {cluster}, dashboard app <code>{dashboardApp}</code>
              </Text>
              {/* Text and not a link: the dashboards of this post don't exist. */}
              {link && (
                <Text variant="body-small" style={{ wordBreak: 'break-all' }}>
                  <code>{link}</code>
                </Text>
              )}
              {error && (
                <Text variant="body-small" color="danger">
                  {error}
                </Text>
              )}
              {!link && !error && (
                <Text variant="body-small" color="secondary">
                  No link
                </Text>
              )}
            </Flex>
          ))}
        </Flex>
      </Flex>
    </Box>
  );
}

const linksPage = PageBlueprint.make({
  params: {
    path: '/',
    title: 'Dashboard links',
    icon: <RiExternalLinkLine />,
    routeRef: createRouteRef(),
    loader: async () => <LinksPage />,
  },
});

export const linksPlugin = createFrontendPlugin({
  pluginId: 'dashboard-links',
  extensions: [linksPage],
});
