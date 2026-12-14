import catalogPlugin from '@backstage/plugin-catalog/alpha';
import { smallCatalog } from '../catalog/catalogConfig';
import { inMemoryCatalogModule } from '../catalog/inMemoryCatalogModule';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { queriesPlugin } from './queriesPlugin';

// The catalog plugin and the page with the queries use the same catalog API. The module
// replaces it with one that answers from memory.
const features = [catalogPlugin, inMemoryCatalogModule, queriesPlugin];

export default function CatalogApiApp() {
  return (
    <EmbeddedBackstageApp
      title="Catalog API app"
      features={features}
      extensions={smallCatalog}
      initialPath="/queries"
    />
  );
}
