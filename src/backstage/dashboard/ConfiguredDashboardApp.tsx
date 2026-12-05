import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { dashboardPlugin } from './dashboardPlugin';
import { deploymentsPlugin, onCallPlugin } from './widgetPlugins';

const features = [dashboardPlugin, deploymentsPlugin, onCallPlugin];

/**
 * The same plugins as in the first app, with what an `app-config.yaml` would contain: the
 * on-call widget moves to the top and gets a new title, the welcome widget is turned off.
 */
const extensions = [
  { 'dashboard-widget:on-call': { config: { title: 'Who to call', wide: true } } },
  { 'dashboard-widget:dashboard/welcome': false },
];

export default function ConfiguredDashboardApp() {
  return (
    <EmbeddedBackstageApp
      title="Configured dashboard app"
      features={features}
      extensions={extensions}
    />
  );
}
