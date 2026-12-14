import catalogPlugin from '@backstage/plugin-catalog/alpha';
import type { JsonValue } from '@backstage/types';
import { smallCatalog } from '../catalog/catalogConfig';
import { inMemoryCatalogModule } from '../catalog/inMemoryCatalogModule';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { memoryStorageModule } from './memoryStorageModule';
import { starsPlugin } from './starsPlugin';

const features = [catalogPlugin, inMemoryCatalogModule, memoryStorageModule, starsPlugin];

const extensions: JsonValue[] = [
  ...smallCatalog,
  // The filter of the catalog with the choice "Starred". Later entries win.
  { 'catalog-filter:catalog/list': { config: { initialFilter: 'all' } } },
];

export default function StarredEntitiesApiApp() {
  return (
    <EmbeddedBackstageApp
      title="Starred entities app"
      features={features}
      extensions={extensions}
      initialPath="/stars"
    />
  );
}
