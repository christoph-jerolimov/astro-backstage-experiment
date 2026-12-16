import catalogPlugin from '@backstage/plugin-catalog/alpha';
import { smallCatalog } from '../catalog/catalogConfig';
import { inMemoryCatalogModule } from '../catalog/inMemoryCatalogModule';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { namesPlugin } from './namesPlugin';

const features = [catalogPlugin, inMemoryCatalogModule, namesPlugin];

export default function EntityPresentationApiApp() {
  return (
    <EmbeddedBackstageApp
      title="Entity presentation app"
      features={features}
      extensions={smallCatalog}
      initialPath="/names"
    />
  );
}
