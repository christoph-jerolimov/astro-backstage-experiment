import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { inMemoryScaffolder } from '../scaffolder/inMemoryScaffolder';
import { scaffolderPaths, smallScaffolder } from '../scaffolder/scaffolderConfig';
import { serviceOutputsModule } from './serviceOutputsModule';
import { templates } from './templates';

const features = [...inMemoryScaffolder(templates), serviceOutputsModule];

export default function TemplateOutputsApp() {
  return (
    <EmbeddedBackstageApp
      title="Template outputs app"
      features={features}
      extensions={smallScaffolder}
      initialPath={scaffolderPaths.template('new-service')}
    />
  );
}
