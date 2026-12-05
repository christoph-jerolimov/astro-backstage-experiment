import type { Entity } from '@backstage/catalog-model';
import { createFrontendModule, useApi, useRouteRef } from '@backstage/frontend-plugin-api';
import catalogPlugin from '@backstage/plugin-catalog/alpha';
import { catalogApiRef, entityRouteRef } from '@backstage/plugin-catalog-react';
import { Box, Card, CardBody, Flex, Link, Text } from '@backstage/ui';
import { useEffect, useState } from 'react';

/** The list of this app: a tile for every component, with a link to the page of the entity. */
function CatalogTiles() {
  const catalogApi = useApi(catalogApiRef);
  const entityLink = useRouteRef(entityRouteRef);
  const [components, setComponents] = useState<Entity[]>([]);
  useEffect(() => {
    catalogApi
      .getEntities({ filter: { kind: 'Component' } })
      .then(({ items }) => setComponents(items));
  }, [catalogApi]);

  return (
    <Box p="4">
      <Flex gap="3" role="list" aria-label="Components" style={{ flexWrap: 'wrap' }}>
        {components.map(({ metadata, spec }) => (
          <Card key={metadata.name} role="listitem" style={{ width: '14rem' }}>
            <CardBody>
              <Flex direction="column" gap="1">
                <Link
                  href={
                    entityLink?.({
                      kind: 'component',
                      namespace: metadata.namespace ?? 'default',
                      name: metadata.name,
                    }) ?? '/'
                  }
                >
                  {metadata.title ?? metadata.name}
                </Link>
                <Text variant="body-small" color="secondary">
                  {String(spec?.type)}, {String(spec?.lifecycle)}
                </Text>
                <Text variant="body-small">{metadata.description}</Text>
              </Flex>
            </CardBody>
          </Card>
        ))}
      </Flex>
    </Box>
  );
}

/**
 * The override only replaces what the page renders. The path, the title, the icon and the
 * route ref stay: the navigation and every link to the catalog work as before.
 */
const tilesCatalogPage = catalogPlugin.getExtension('page:catalog').override({
  factory: (originalFactory) =>
    originalFactory({
      params: { loader: async () => <CatalogTiles /> },
    }),
});

export const tilesCatalogModule = createFrontendModule({
  pluginId: 'catalog',
  extensions: [tilesCatalogPage],
});
