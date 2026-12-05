import homePlugin from '@backstage/plugin-home/alpha';
import type { JsonValue } from '@backstage/types';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { homePath, smallHome } from '../home/homeConfig';
import { teamWidgetsPlugin } from '../home-widgets/teamWidgetsPlugin';
import { fixedLayoutModule } from './fixedLayoutModule';

const features = [homePlugin, teamWidgetsPlugin, fixedLayoutModule];

const extensions: JsonValue[] = [
  ...smallHome,
  {
    'page:home': {
      config: {
        // The same config as for the layout of the home plugin, what it means is up to the layout.
        defaultConfig: [
          { component: 'TeamWelcome', column: 0, row: 0, width: 7, height: 2 },
          { component: 'home-page-widget:team/on-call', column: 7, row: 0, width: 5, height: 2 },
          { component: 'home-page-widget:team/standup', column: 0, row: 2, width: 5, height: 3 },
          { component: 'HomePageToolkit', column: 5, row: 2, width: 7, height: 3 },
        ],
      },
    },
  },
];

export default function HomeLayoutsApp() {
  return (
    <EmbeddedBackstageApp
      title="Home layout app"
      features={features}
      extensions={extensions}
      initialPath={homePath}
    />
  );
}
