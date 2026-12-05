import catalogPlugin from '@backstage/plugin-catalog/alpha';
import { catalogPaths, smallCatalog } from '../catalog/catalogConfig';
import { inMemoryCatalogModule } from '../catalog/inMemoryCatalogModule';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { tilesCatalogModule } from './tilesCatalogModule';

const features = [catalogPlugin, inMemoryCatalogModule, tilesCatalogModule];

export default function CatalogTilesApp() {
  return (
    <EmbeddedBackstageApp
      title="Catalog tiles app"
      features={features}
      extensions={smallCatalog}
      initialPath={catalogPaths.index}
    />
  );
}
