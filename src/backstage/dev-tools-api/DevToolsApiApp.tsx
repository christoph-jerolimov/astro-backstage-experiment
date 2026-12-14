import devToolsPlugin from '@backstage/plugin-devtools/alpha';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { devToolsModule } from './devToolsModule';
import { statusPlugin } from './statusPlugin';

const features = [statusPlugin, devToolsPlugin, devToolsModule];

// The tab with the scheduled tasks reads the list of backend plugins from the config of the app.
const appConfig = { devTools: { scheduledTasks: { plugins: ['catalog'] } } };

export default function DevToolsApiApp() {
  return <EmbeddedBackstageApp title="DevTools API app" features={features} config={appConfig} />;
}
