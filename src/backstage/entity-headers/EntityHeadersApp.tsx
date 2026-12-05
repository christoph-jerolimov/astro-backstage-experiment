import catalogPlugin from '@backstage/plugin-catalog/alpha';
import { catalogPaths, smallCatalog } from '../catalog/catalogConfig';
import { inMemoryCatalogModule } from '../catalog/inMemoryCatalogModule';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { experimentalHeaderModule } from './experimentalHeaderModule';

const features = [catalogPlugin, inMemoryCatalogModule, experimentalHeaderModule];

export default function EntityHeadersApp() {
  return (
    <EmbeddedBackstageApp
      title="Older entity header app"
      features={features}
      extensions={smallCatalog}
      initialPath={catalogPaths.invoiceWorker}
    />
  );
}
