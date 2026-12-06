import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { portalEntities } from '../portal/portalCatalog';
import { catalogExtensions, catalogFeaturesOf } from './catalogFeatures';

const features = catalogFeaturesOf(portalEntities);

/** The catalog of the shop: twelve entities from six YAML files. */
export default function SoftwareCatalogApp() {
  return (
    <EmbeddedBackstageApp
      title="Software catalog app"
      features={features}
      extensions={catalogExtensions}
      initialPath="/catalog"
    />
  );
}
