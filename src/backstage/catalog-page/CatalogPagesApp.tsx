import catalogPlugin from '@backstage/plugin-catalog/alpha';
import type { JsonValue } from '@backstage/types';
import { catalogPaths, smallCatalog } from '../catalog/catalogConfig';
import { inMemoryCatalogModule } from '../catalog/inMemoryCatalogModule';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';

const features = [catalogPlugin, inMemoryCatalogModule];

/** In an `app-config.yaml` this is the list under `app.extensions`. */
const extensions: JsonValue[] = [
  ...smallCatalog,
  // Two entities on a page, so that the three components of this app need a second one.
  { 'page:catalog': { config: { pagination: { mode: 'offset', limit: 2 } } } },
];

export default function CatalogPagesApp() {
  return (
    <EmbeddedBackstageApp
      title="Catalog pages app"
      features={features}
      extensions={extensions}
      initialPath={catalogPaths.index}
    />
  );
}
