import kubernetesPlugin from '@backstage/plugin-kubernetes/alpha';
import type { JsonValue } from '@backstage/types';
import { BrowserCatalogClient } from '../catalog/BrowserCatalogClient';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { kubernetesEntities } from '../kubernetes-intro/kubernetesCatalog';
import { catalogWith } from '../scaffolder/inMemoryScaffolder';
import { memoryClustersModule } from './memoryClusters';
import { podsPlugin } from './podsPlugin';
import { proxyConfig } from './proxyConfig';

/** In an `app-config.yaml` this is the list under `app.extensions`. */
const extensions: JsonValue[] = [
  { 'catalog-filter:catalog/mode': false },
  { 'catalog-filter:catalog/namespace': false },
  { 'catalog-filter:catalog/processing-status': false },
];

const features = [
  podsPlugin,
  ...catalogWith(new BrowserCatalogClient({ entities: kubernetesEntities })),
  kubernetesPlugin,
  memoryClustersModule,
];

export default function KubernetesProxyApiApp() {
  return (
    <EmbeddedBackstageApp
      title="Kubernetes proxy API app"
      features={features}
      extensions={extensions}
      config={proxyConfig}
    />
  );
}
