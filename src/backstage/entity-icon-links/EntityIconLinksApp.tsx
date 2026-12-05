import catalogPlugin from '@backstage/plugin-catalog/alpha';
import { catalogPaths, smallCatalog } from '../catalog/catalogConfig';
import { inMemoryCatalogModule } from '../catalog/inMemoryCatalogModule';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { monitoringPlugin } from './monitoringPlugin';

const features = [catalogPlugin, inMemoryCatalogModule, monitoringPlugin];

const extensions = [
  ...smallCatalog,
  // The config of an icon link can replace its label and its title.
  { 'entity-icon-link:monitoring/dashboard': { config: { label: 'Metrics' } } },
  // No entity of this catalog has a source location.
  { 'entity-icon-link:catalog/view-source': false },
];

export default function EntityIconLinksApp() {
  return (
    <EmbeddedBackstageApp
      title="Entity links app"
      features={features}
      extensions={extensions}
      initialPath={catalogPaths.shopFrontend}
    />
  );
}
