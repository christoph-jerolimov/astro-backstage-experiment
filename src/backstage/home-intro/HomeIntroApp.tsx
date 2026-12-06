import type { JsonValue } from '@backstage/types';
import { useMemo } from 'react';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { MemoryStorage } from '../embedded/MemoryStorage';
import { homeExtensions, homeFeaturesWith } from './homeFeatures';
import StoragePanel from './StoragePanel';

/** In an `app-config.yaml` this is the list under `app.extensions`. */
const extensions: JsonValue[] = [
  ...homeExtensions,
  {
    'page:home': {
      config: {
        // The page of a user who has not changed it. The grid has twelve columns.
        defaultConfig: [
          { component: 'HomePageSearchBar', column: 0, row: 0, width: 12, height: 2 },
          { component: 'HomePageToolkit', column: 0, row: 2, width: 6, height: 3 },
          { component: 'HomePageStarredEntities', column: 6, row: 2, width: 6, height: 3 },
          { component: 'HomePageRecentlyVisited', column: 0, row: 5, width: 6, height: 4 },
          { component: 'HomePageMostVisited', column: 6, row: 5, width: 6, height: 4 },
        ],
      },
    },
  },
];

/** A home page with five widgets, and below it what the app stores for the user. */
export default function HomeIntroApp() {
  const storage = useMemo(() => new MemoryStorage(), []);
  const features = useMemo(() => homeFeaturesWith(storage), [storage]);

  return (
    <div>
      <EmbeddedBackstageApp
        title="Home app"
        features={features}
        extensions={extensions}
        initialPath="/home"
      />
      <StoragePanel storage={storage} />
    </div>
  );
}
