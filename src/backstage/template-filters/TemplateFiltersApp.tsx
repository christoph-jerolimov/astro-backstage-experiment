import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { inMemoryScaffolder } from '../scaffolder/inMemoryScaffolder';
import { scaffolderPaths, smallScaffolder } from '../scaffolder/scaffolderConfig';
import { experimentalFilterModule } from './experimentalFilterModule';
import { templates } from './templates';

const features = [...inMemoryScaffolder(templates), experimentalFilterModule];

export default function TemplateFiltersApp() {
  return (
    <EmbeddedBackstageApp
      title="Template filters app"
      features={features}
      extensions={smallScaffolder}
      initialPath={scaffolderPaths.templates}
    />
  );
}
