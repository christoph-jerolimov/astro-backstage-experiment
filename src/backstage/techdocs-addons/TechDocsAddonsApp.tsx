import { smallCatalog } from '../catalog/catalogConfig';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { inMemoryTechDocs, techdocsPaths } from '../techdocs/inMemoryTechDocs';
import { readingAddonsModule } from './readingAddonsModule';

const features = [...inMemoryTechDocs, readingAddonsModule];

export default function TechDocsAddonsApp() {
  return (
    <EmbeddedBackstageApp
      title="TechDocs addons app"
      features={features}
      extensions={smallCatalog}
      initialPath={techdocsPaths.reader}
    />
  );
}
