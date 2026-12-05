import homePlugin from '@backstage/plugin-home/alpha';
import type { JsonValue } from '@backstage/types';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { homePath, smallHome } from '../home/homeConfig';
import { teamWidgetsPlugin } from './teamWidgetsPlugin';

const features = [homePlugin, teamWidgetsPlugin];

// What a regular app has under `app.extensions` in its `app-config.yaml`.
const extensions: JsonValue[] = [
  ...smallHome,
  {
    'page:home': {
      config: {
        // The widgets that the page shows until a user changes it.
        defaultConfig: [
          { component: 'TeamWelcome', column: 0, row: 0, width: 6, height: 2 },
          { component: 'home-page-widget:team/on-call', column: 0, row: 2, width: 3, height: 3 },
          { component: 'home-page-widget:team/standup', column: 3, row: 2, width: 3, height: 3 },
        ],
      },
    },
  },
];

export default function HomeWidgetsApp() {
  return (
    <EmbeddedBackstageApp
      title="Home widgets app"
      features={features}
      extensions={extensions}
      initialPath={homePath}
    />
  );
}
