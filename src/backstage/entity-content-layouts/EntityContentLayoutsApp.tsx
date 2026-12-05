import catalogPlugin from '@backstage/plugin-catalog/alpha';
import { catalogPaths, smallCatalog } from '../catalog/catalogConfig';
import { inMemoryCatalogModule } from '../catalog/inMemoryCatalogModule';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { serviceLayoutModule } from './serviceLayoutModule';

const features = [catalogPlugin, inMemoryCatalogModule, serviceLayoutModule];

export default function EntityContentLayoutsApp() {
  return (
    <EmbeddedBackstageApp
      title="Entity layout app"
      features={features}
      extensions={smallCatalog}
      initialPath={catalogPaths.shopApi}
    />
  );
}
