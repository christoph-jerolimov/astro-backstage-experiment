import catalogPlugin from '@backstage/plugin-catalog/alpha';
import { catalogPaths, smallCatalog } from '../catalog/catalogConfig';
import { inMemoryCatalogModule } from '../catalog/inMemoryCatalogModule';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { deploymentsPlugin, handbookPlugin } from './entityContentPlugins';

const features = [catalogPlugin, inMemoryCatalogModule, deploymentsPlugin, handbookPlugin];

export default function EntityContentsApp() {
  return (
    <EmbeddedBackstageApp
      title="Entity contents app"
      features={features}
      extensions={smallCatalog}
      initialPath={catalogPaths.shopFrontend}
    />
  );
}
