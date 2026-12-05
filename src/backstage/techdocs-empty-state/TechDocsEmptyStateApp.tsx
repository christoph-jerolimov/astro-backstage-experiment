import { smallCatalog } from '../catalog/catalogConfig';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { inMemoryTechDocs, techdocsPaths } from '../techdocs/inMemoryTechDocs';
import { emptyStateModule } from './emptyStateModule';

const features = [...inMemoryTechDocs, emptyStateModule];

export default function TechDocsEmptyStateApp() {
  return (
    <EmbeddedBackstageApp
      title="TechDocs empty state app"
      features={features}
      extensions={smallCatalog}
      initialPath={techdocsPaths.entityDocs('shop-frontend')}
    />
  );
}
