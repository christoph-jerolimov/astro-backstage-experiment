import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { sidebarModule } from './sidebarModule';
import { deploymentsPlugin, helpPlugin, shopPlugin } from './sidebarPlugins';

const features = [shopPlugin, deploymentsPlugin, helpPlugin, sidebarModule];

/**
 * The same plugins as in the first app, with what an `app-config.yaml` would contain: the
 * deployments item gets a new parent and a new title, the help group is turned off.
 */
const extensions = [
  {
    'sidebar-item:deployments': {
      attachTo: { id: 'app/nav', input: 'children' },
      config: { title: 'Releases' },
    },
  },
  { 'sidebar-item:help': false },
];

export default function ConfiguredSidebarTreeApp() {
  return (
    <EmbeddedBackstageApp
      title="Configured sidebar app"
      features={features}
      extensions={extensions}
    />
  );
}
