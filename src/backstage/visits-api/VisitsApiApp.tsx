import homePlugin from '@backstage/plugin-home/alpha';
import type { JsonValue } from '@backstage/types';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { wideGridLayoutModule } from '../home-intro/wideGridLayoutModule';
import { visitsModules } from './visitsModules';
import { visitsPlugin } from './visitsPlugin';

const features = [visitsPlugin, homePlugin, wideGridLayoutModule, ...visitsModules];

/** In an `app-config.yaml` this is the list under `app.extensions`. */
const extensions: JsonValue[] = [
  // The part of the home plugin that calls `save` for every page. It is off by default.
  { 'app-root-element:home/visit-listener': true },
  // These widgets need the internet, a catalog, or show the time.
  { 'home-page-widget:home/random-joke': false },
  { 'home-page-widget:home/starred-entities': false },
  { 'home-page-widget:home/world-clock': false },
  {
    'page:home': {
      config: {
        // The home page with the two widgets that call `list`.
        defaultConfig: [
          { component: 'HomePageRecentlyVisited', column: 0, row: 0, width: 6, height: 5 },
          { component: 'HomePageMostVisited', column: 6, row: 0, width: 6, height: 5 },
        ],
      },
    },
  },
];

export default function VisitsApiApp() {
  return (
    <EmbeddedBackstageApp title="Visits API app" features={features} extensions={extensions} />
  );
}
