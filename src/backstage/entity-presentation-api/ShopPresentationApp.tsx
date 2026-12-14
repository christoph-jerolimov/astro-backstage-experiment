import catalogPlugin from '@backstage/plugin-catalog/alpha';
import { smallCatalog } from '../catalog/catalogConfig';
import { inMemoryCatalogModule } from '../catalog/inMemoryCatalogModule';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { namesPlugin } from './namesPlugin';
import { shopPresentationModule } from './shopPresentationModule';

const features = [catalogPlugin, inMemoryCatalogModule, namesPlugin, shopPresentationModule];

export default function ShopPresentationApp() {
  return (
    <EmbeddedBackstageApp
      title="Shop presentation app"
      features={features}
      extensions={smallCatalog}
      initialPath="/names"
    />
  );
}
