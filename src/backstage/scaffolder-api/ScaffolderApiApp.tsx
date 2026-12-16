import scaffolderPlugin from '@backstage/plugin-scaffolder/alpha';
import { BrowserCatalogClient } from '../catalog/BrowserCatalogClient';
import { entities } from '../catalog/entities';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { catalogWith } from '../scaffolder/inMemoryScaffolder';
import { smallScaffolder } from '../scaffolder/scaffolderConfig';
import { scrollTargetModule } from '../scaffolder/scrollTargetModule';
import { runnerPlugin } from './runnerPlugin';
import { scaffolderModule } from './scaffolderModule';
import { template } from './template';

const features = [
  runnerPlugin,
  // The scaffolder plugin finds its templates in the catalog.
  ...catalogWith(new BrowserCatalogClient({ entities: [...entities, template] })),
  scaffolderPlugin,
  scaffolderModule,
  scrollTargetModule,
];

export default function ScaffolderApiApp() {
  return (
    <EmbeddedBackstageApp
      title="Scaffolder API app"
      features={features}
      extensions={smallScaffolder}
    />
  );
}
