import {
  coreExtensionData,
  createFrontendModule,
  useRouteRef,
} from '@backstage/frontend-plugin-api';
import { useEntity } from '@backstage/plugin-catalog-react';
import techdocsPlugin from '@backstage/plugin-techdocs/alpha';
import { Box, ButtonLink, Flex, Text } from '@backstage/ui';

const steps = [
  'Add a docs folder with an index.md file to the repository.',
  'Add a mkdocs.yml file with the name of the documentation.',
  'Add the annotation backstage.io/techdocs-ref: dir:. to the catalog-info.yaml file.',
];

/** Rendered in the documentation tab of an entity that has no documentation. */
function NoDocumentation() {
  const { entity } = useEntity();
  const docsLink = useRouteRef(techdocsPlugin.routes.docRoot);
  const example = docsLink?.({ namespace: 'default', kind: 'component', name: 'shop-api' });
  return (
    <Box p="4">
      <Flex direction="column" gap="3" align="start">
        <Text as="h2" variant="title-small">
          {entity.metadata.title ?? entity.metadata.name} has no documentation yet
        </Text>
        <Text as="p">The shop teams write their documentation next to the code:</Text>
        <Flex direction="column" gap="1" role="list" aria-label="Steps">
          {steps.map((step, index) => (
            <Text key={step} as="p" role="listitem">
              {index + 1}. {step}
            </Text>
          ))}
        </Flex>
        {example && <ButtonLink href={example}>See the documentation of the Shop API</ButtonLink>}
      </Flex>
    </Box>
  );
}

/**
 * The TechDocs plugin creates this extension with `createExtension`, there is no blueprint
 * for it. Its factory returns nothing, and the tab then shows which annotation is missing.
 * The override keeps the ID, the attachment point and the output, and replaces the factory.
 */
const emptyState = techdocsPlugin.getExtension('empty-state:techdocs/entity-content').override({
  factory: () => [coreExtensionData.reactElement(<NoDocumentation />)],
});

export const emptyStateModule = createFrontendModule({
  pluginId: 'techdocs',
  extensions: [emptyState],
});
