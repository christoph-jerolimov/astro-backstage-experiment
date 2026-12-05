import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { inMemoryScaffolder } from '../scaffolder/inMemoryScaffolder';
import { scaffolderPaths, smallScaffolder } from '../scaffolder/scaffolderConfig';
import { requestedByDecoratorModule } from './requestedByDecoratorModule';
import { templates } from './templates';

const features = [...inMemoryScaffolder(templates), requestedByDecoratorModule];

export default function FormDecoratorsApp() {
  return (
    <EmbeddedBackstageApp
      title="Form decorators app"
      features={features}
      extensions={smallScaffolder}
      initialPath={scaffolderPaths.template('new-service')}
    />
  );
}
