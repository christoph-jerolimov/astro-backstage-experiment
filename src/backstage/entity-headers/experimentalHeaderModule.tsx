import { createFrontendModule } from '@backstage/frontend-plugin-api';
import { useEntity } from '@backstage/plugin-catalog-react';
import { EntityHeaderBlueprint } from '@backstage/plugin-catalog-react/alpha';
import { Alert, Container, Header } from '@backstage/ui';

/** The header of an entity that nobody should depend on yet. */
function ExperimentalHeader() {
  const { entity } = useEntity();
  return (
    // The element is rendered into the grid of the older entity page, as its header.
    <div style={{ gridArea: 'pageHeader' }}>
      <Header
        title={entity.metadata.title ?? entity.metadata.name}
        tags={[{ label: 'Experimental' }, { label: String(entity.spec?.type) }]}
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
    </div>
  );
}

export const experimentalHeaderModule = createFrontendModule({
  pluginId: 'catalog',
  extensions: [
    EntityHeaderBlueprint.make({
      name: 'experimental',
      params: {
        filter: { 'spec.lifecycle': 'experimental' },
        // The loader returns an element. The catalog plugin renders it and knows nothing more.
        loader: async () => <ExperimentalHeader />,
      },
    }),
  ],
});
