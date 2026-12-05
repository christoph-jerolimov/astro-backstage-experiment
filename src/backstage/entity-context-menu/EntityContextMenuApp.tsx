import catalogPlugin from '@backstage/plugin-catalog/alpha';
import { catalogPaths, smallCatalog } from '../catalog/catalogConfig';
import { inMemoryCatalogModule } from '../catalog/inMemoryCatalogModule';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { chatPlugin } from './chatPlugin';

const features = [catalogPlugin, inMemoryCatalogModule, chatPlugin];

const extensions = [
  ...smallCatalog,
  // Nobody can unregister an entity of this catalog.
  { 'entity-context-menu-item:catalog/unregister-entity': false },
];

export default function EntityContextMenuApp() {
  return (
    <EmbeddedBackstageApp
      title="Entity menu app"
      features={features}
      extensions={extensions}
      initialPath={catalogPaths.shopFrontend}
    />
  );
}
