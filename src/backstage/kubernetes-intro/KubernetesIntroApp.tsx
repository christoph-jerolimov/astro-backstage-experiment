import kubernetesPlugin from '@backstage/plugin-kubernetes/alpha';
import type { JsonValue } from '@backstage/types';
import { useMemo, useState } from 'react';
import { BrowserCatalogClient } from '../catalog/BrowserCatalogClient';
import ConfigChoices from '../embedded/ConfigChoices';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { catalogWith } from '../scaffolder/inMemoryScaffolder';
import type { ClusterState } from './clusterData';
import { fakeKubernetesModule } from './fakeKubernetesApi';
import { kubernetesEntities } from './kubernetesCatalog';

/** In an `app-config.yaml` this is the list under `app.extensions`. */
const extensions: JsonValue[] = [
  { 'catalog-filter:catalog/mode': false },
  { 'catalog-filter:catalog/namespace': false },
  { 'catalog-filter:catalog/processing-status': false },
  { 'entity-card:catalog/has-subcomponents': false },
  { 'entity-card:catalog/depends-on-resources': false },
  { 'entity-card:catalog/depends-on-components': false },
];

const states: { label: string; description: string; state: ClusterState }[] = [
  {
    label: 'All pods run',
    description: 'Three pods on production and two on staging, all of them ready.',
    state: 'healthy',
  },
  {
    label: 'A release crashes',
    description: 'On staging, the pod of the new release starts and ends, again and again.',
    state: 'crashing',
  },
  {
    label: 'A cluster does not answer',
    description: 'The backend reaches production, and gets no answer from staging.',
    state: 'unreachable',
  },
];

/**
 * A portal with the catalog and the Kubernetes plugin. The clusters are data in the browser.
 * The buttons above the portal choose what happens on them.
 */
export default function KubernetesIntroApp() {
  const [selected, setSelected] = useState(0);
  const state = states[selected].state;
  const features = useMemo(
    () => [
      ...catalogWith(new BrowserCatalogClient({ entities: kubernetesEntities })),
      kubernetesPlugin,
      fakeKubernetesModule(() => state),
    ],
    [state],
  );
  return (
    <div>
      <ConfigChoices
        label="What happens on the clusters"
        choices={states}
        selected={selected}
        onSelect={setSelected}
      />
      <EmbeddedBackstageApp
        key={state}
        title="Portal with Kubernetes"
        features={features}
        extensions={extensions}
        initialPath="/catalog/default/component/shop-api/kubernetes"
      />
    </div>
  );
}
