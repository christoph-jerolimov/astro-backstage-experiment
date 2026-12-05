import catalogPlugin from '@backstage/plugin-catalog/alpha';
import { catalogPaths, smallCatalog } from '../catalog/catalogConfig';
import { inMemoryCatalogModule } from '../catalog/inMemoryCatalogModule';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { chatFilterPlugin } from './chatFilterPlugin';

const features = [catalogPlugin, inMemoryCatalogModule, chatFilterPlugin];

export default function CatalogFiltersApp() {
  return (
    <EmbeddedBackstageApp
      title="Catalog filters app"
      features={features}
      extensions={smallCatalog}
      initialPath={catalogPaths.index}
    />
  );
}
