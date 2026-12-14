import catalogPlugin from '@backstage/plugin-catalog/alpha';
import { smallCatalog } from '../catalog/catalogConfig';
import { inMemoryCatalogModule } from '../catalog/inMemoryCatalogModule';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { iconsPlugin } from './iconsPlugin';
import { linkIconsModule } from './linkIconsModule';

// The catalog is here as a plugin that looks up icons: its entities name them in their links.
const features = [iconsPlugin, catalogPlugin, inMemoryCatalogModule, linkIconsModule];

export default function IconsApiApp() {
  return (
    <EmbeddedBackstageApp title="Icons API app" features={features} extensions={smallCatalog} />
  );
}
