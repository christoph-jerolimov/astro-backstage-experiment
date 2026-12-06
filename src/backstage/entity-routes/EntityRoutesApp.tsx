import catalogPlugin from '@backstage/plugin-catalog/alpha';
import { catalogPaths, smallCatalog } from '../catalog/catalogConfig';
import { inMemoryCatalogModule } from '../catalog/inMemoryCatalogModule';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { releasesPlugin } from './releasesPlugin';

const features = [catalogPlugin, inMemoryCatalogModule, releasesPlugin];

export default function EntityRoutesApp() {
  return (
    <EmbeddedBackstageApp
      title="Entity routes app"
      features={features}
      extensions={smallCatalog}
      initialPath={catalogPaths.shopFrontend}
    />
  );
}
