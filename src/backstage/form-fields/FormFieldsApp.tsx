import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { inMemoryScaffolder } from '../scaffolder/inMemoryScaffolder';
import { scaffolderPaths, smallScaffolder } from '../scaffolder/scaffolderConfig';
import { serviceNameFieldModule } from './serviceNameFieldModule';
import { templates } from './templates';

const features = [...inMemoryScaffolder(templates), serviceNameFieldModule];

export default function FormFieldsApp() {
  return (
    <EmbeddedBackstageApp
      title="Form fields app"
      features={features}
      extensions={smallScaffolder}
      initialPath={scaffolderPaths.template('new-service')}
    />
  );
}
