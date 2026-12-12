import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { servicesPlugin } from '../pages/servicesPlugin';
import { headerLayoutModule } from './headerLayoutModule';
import { applicationHeaderModule, environmentPlugin, maintenancePlugin } from './headerPlugins';

const features = [
  servicesPlugin,
  headerLayoutModule,
  environmentPlugin,
  maintenancePlugin,
  applicationHeaderModule,
];

/**
 * The same plugins as in the first app, with what an `app-config.yaml` would contain: the
 * header of the application comes first, the note about the environment is turned off.
 */
const extensions = ['app-header:app', { 'app-header:environment': false }];

export default function ConfiguredAppHeadersApp() {
  return (
    <EmbeddedBackstageApp
      title="Configured app headers app"
      features={features}
      extensions={extensions}
    />
  );
}
