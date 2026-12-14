import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { buildsPlugin, cancelBuildsModule } from '../header-actions/buildsPlugin';
import { actionsPlugin } from './actionsPlugin';

// The builds plugin has one header action, a module for it adds a second one.
const features = [buildsPlugin, cancelBuildsModule, actionsPlugin];

export default function PluginHeaderActionsApiApp() {
  return <EmbeddedBackstageApp title="Plugin header actions API app" features={features} />;
}
