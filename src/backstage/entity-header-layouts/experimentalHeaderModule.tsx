import { createFrontendModule } from '@backstage/frontend-plugin-api';
import { useEntity } from '@backstage/plugin-catalog-react';
import {
  EntityHeaderLayoutBlueprint,
  type EntityHeaderLayoutProps,
} from '@backstage/plugin-catalog-react/alpha';
import { Alert, Container, Header } from '@backstage/ui';

/** The header of an entity that nobody should depend on yet. */
function ExperimentalHeader({ tabs, activeTabId }: EntityHeaderLayoutProps) {
  const { entity } = useEntity();
  return (
    <>
      <Header
        title={entity.metadata.title ?? entity.metadata.name}
        tags={[{ label: 'Experimental' }, { label: String(entity.spec?.type) }]}
        // The catalog plugin knows the contents of the entity, the header renders their tabs.
        tabs={tabs}
        activeTabId={activeTabId}
      />
      <Container>
        <Alert
          status="warning"
          icon
          mb="4"
          title="This is an experiment"
          description={`${entity.metadata.title} can change or go away at any time.`}
        />
      </Container>
    </>
  );
}

export const experimentalHeaderModule = createFrontendModule({
  pluginId: 'catalog',
  extensions: [
    EntityHeaderLayoutBlueprint.make({
      name: 'experimental',
      params: {
        filter: { 'spec.lifecycle': 'experimental' },
        loader: async () => ExperimentalHeader,
      },
    }),
  ],
});
