import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { servicesPlugin } from '../pages/servicesPlugin';
import { headerLayoutModule } from './headerLayoutModule';
import { applicationHeaderModule, environmentPlugin, maintenancePlugin } from './headerPlugins';

// The headers of plugins are rendered in the order of the plugins in this list. A header
// that a module adds comes after them.
const features = [
  servicesPlugin,
  headerLayoutModule,
  environmentPlugin,
  maintenancePlugin,
  applicationHeaderModule,
];

export default function AppHeadersApp() {
  return <EmbeddedBackstageApp title="App headers app" features={features} />;
}
