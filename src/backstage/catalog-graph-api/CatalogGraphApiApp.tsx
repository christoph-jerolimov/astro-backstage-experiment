import type { FrontendFeature } from '@backstage/frontend-plugin-api';
import catalogGraphPlugin from '@backstage/plugin-catalog-graph/alpha';
import type { JsonValue } from '@backstage/types';
import { useState } from 'react';
import { BrowserCatalogClient } from '../catalog/BrowserCatalogClient';
import ConfigChoices from '../embedded/ConfigChoices';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { catalogWith } from '../scaffolder/inMemoryScaffolder';
import { graphApiModule } from './graphApiModule';
import { relationsPlugin } from './relationsPlugin';
import { reviewedEntities } from './reviewRelations';

const pluginFeatures: FrontendFeature[] = [
  relationsPlugin,
  ...catalogWith(new BrowserCatalogClient({ entities: reviewedEntities })),
  catalogGraphPlugin,
];

const choices = [
  {
    label: 'The API of the plugin',
    description:
      'The app has the catalog graph API that the plugin brings. It knows the relations of the catalog model.',
    features: pluginFeatures,
  },
  {
    label: 'The API of the module',
    description:
      'A module replaces the API. The graph knows the reviews now, and leaves the people of a team out until a viewer selects them.',
    features: [...pluginFeatures, graphApiModule],
  },
];

const extensions: JsonValue[] = [
  // The graph starts at the team that reviews, and goes one step.
  {
    'page:catalog-graph': {
      config: { rootEntityRefs: ['group:default/team-web'], maxDepth: 1 },
    },
  },
  // Everybody is a guest here and owns nothing, so the list of the catalog starts with all.
  { 'catalog-filter:catalog/list': { config: { initialFilter: 'all' } } },
];

/** The wheel scrolls the post. It zooms the graph only together with the Ctrl key. */
function keepWheelForThePost(event: React.WheelEvent) {
  if (!event.ctrlKey && !event.metaKey) {
    event.stopPropagation();
  }
}

/**
 * An app with the catalog graph plugin and a page that lists what the catalog graph API says.
 * The buttons above the app start it with the API of the plugin, or with the one of a module.
 */
export default function CatalogGraphApiApp() {
  const [selected, setSelected] = useState(0);

  return (
    <div>
      <ConfigChoices
        label="Catalog graph API"
        choices={choices}
        selected={selected}
        onSelect={setSelected}
      />
      <div onWheelCapture={keepWheelForThePost}>
        <EmbeddedBackstageApp
          key={selected}
          title="Graph API app"
          features={choices[selected].features}
          extensions={extensions}
        />
      </div>
    </div>
  );
}
