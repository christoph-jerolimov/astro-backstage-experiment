import type { FrontendFeature } from '@backstage/frontend-plugin-api';
import apiDocsPlugin from '@backstage/plugin-api-docs/alpha';
import type { JsonValue } from '@backstage/types';
import { useState } from 'react';
import { BrowserCatalogClient } from '../catalog/BrowserCatalogClient';
import ConfigChoices from '../embedded/ConfigChoices';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { catalogWith } from '../scaffolder/inMemoryScaffolder';
import { apiDocsConfigModule } from './apiDocsConfigModule';
import { eventsEntities } from './eventsCatalog';
import { widgetsPlugin } from './widgetsPlugin';

const pluginFeatures: FrontendFeature[] = [
  widgetsPlugin,
  ...catalogWith(new BrowserCatalogClient({ entities: eventsEntities })),
  apiDocsPlugin,
];

const choices = [
  {
    label: 'The API of the plugin',
    description:
      'The app has the config API that the API docs plugin brings, with widgets for five types.',
    features: pluginFeatures,
  },
  {
    label: 'The API of the module',
    description:
      'A module replaces the config API. It has the five widgets of the plugin, and one for the type events.',
    features: [...pluginFeatures, apiDocsConfigModule],
  },
];

const extensions: JsonValue[] = [
  // Everybody is a guest here and owns nothing, so the lists start with all entities.
  { 'catalog-filter:catalog/list': { config: { initialFilter: 'all' } } },
  { 'page:api-docs': { config: { initiallySelectedFilter: 'all' } } },
];

/**
 * An app with the API docs plugin and a page that asks its config API for the widgets. The
 * buttons above the app start it with the API of the plugin, or with the one of a module.
 */
export default function ApiDocsConfigApiApp() {
  const [selected, setSelected] = useState(0);

  return (
    <div>
      <ConfigChoices
        label="API docs config API"
        choices={choices}
        selected={selected}
        onSelect={setSelected}
      />
      <EmbeddedBackstageApp
        key={selected}
        title="API widgets app"
        features={choices[selected].features}
        extensions={extensions}
      />
    </div>
  );
}
