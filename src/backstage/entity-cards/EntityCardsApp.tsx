import catalogPlugin from '@backstage/plugin-catalog/alpha';
import { catalogPaths, smallCatalog } from '../catalog/catalogConfig';
import { inMemoryCatalogModule } from '../catalog/inMemoryCatalogModule';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { uptimePlugin } from './uptimePlugin';

const features = [catalogPlugin, inMemoryCatalogModule, uptimePlugin];

export default function EntityCardsApp() {
  return (
    <EmbeddedBackstageApp
      title="Entity cards app"
      features={features}
      extensions={smallCatalog}
      initialPath={catalogPaths.shopFrontend}
    />
  );
}
