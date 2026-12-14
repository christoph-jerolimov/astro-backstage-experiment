import kubernetesPlugin from '@backstage/plugin-kubernetes/alpha';
import type { JsonValue } from '@backstage/types';
import { useMemo, useState } from 'react';
import { BrowserCatalogClient } from '../catalog/BrowserCatalogClient';
import ConfigChoices from '../embedded/ConfigChoices';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import type { ClusterState } from '../kubernetes-intro/clusterData';
import { fakeKubernetesModule } from '../kubernetes-intro/fakeKubernetesApi';
import { kubernetesEntities } from '../kubernetes-intro/kubernetesCatalog';
import { catalogWith } from '../scaffolder/inMemoryScaffolder';
import { workloadsPlugin } from './workloadsPlugin';

/** In an `app-config.yaml` this is the list under `app.extensions`. */
const extensions: JsonValue[] = [
  { 'catalog-filter:catalog/mode': false },
  { 'catalog-filter:catalog/namespace': false },
  { 'catalog-filter:catalog/processing-status': false },
];

const states: { label: string; description: string; state: ClusterState }[] = [
  {
    label: 'All clusters answer',
    description: 'Three pods on production and two on staging.',
    state: 'healthy',
  },
  {
    label: 'A release crashes',
    description: 'Staging has a third pod, its container ends after every start.',
    state: 'crashing',
  },
  {
    label: 'A cluster does not answer',
    description: 'The backend reaches production, and gets no answer from staging.',
    state: 'unreachable',
  },
];

/**
 * An app with a page that calls the Kubernetes API, and the Kubernetes plugin, which calls
 * the same API. The module of the post about Kubernetes answers the calls in the browser.
 */
export default function KubernetesApiApp() {
  const [selected, setSelected] = useState(0);
  const state = states[selected].state;
  const features = useMemo(
    () => [
      workloadsPlugin,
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
        title="Kubernetes API app"
        features={features}
        extensions={extensions}
      />
    </div>
  );
}
