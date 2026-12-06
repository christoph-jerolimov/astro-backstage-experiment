import apiDocsPlugin from '@backstage/plugin-api-docs/alpha';
import type { JsonValue } from '@backstage/types';
import { useState } from 'react';
import { BrowserCatalogClient } from '../catalog/BrowserCatalogClient';
import ConfigChoices from '../embedded/ConfigChoices';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { catalogWith } from '../scaffolder/inMemoryScaffolder';
import { apiEntities } from './apiCatalog';

// The catalog plugin with the entities of the YAML files, and the API docs plugin.
const features = [
  ...catalogWith(new BrowserCatalogClient({ entities: apiEntities })),
  apiDocsPlugin,
];

/** In an `app-config.yaml` this is the list under `app.extensions`. */
const extensions: JsonValue[] = [
  { 'catalog-filter:catalog/mode': false },
  { 'catalog-filter:catalog/namespace': false },
  { 'catalog-filter:catalog/processing-status': false },
  { 'entity-card:catalog/has-subcomponents': false },
  { 'entity-card:catalog/depends-on-resources': false },
  { 'entity-card:catalog/depends-on-components': false },
];

const places = [
  {
    label: 'All APIs',
    description: 'The page of the API docs plugin: a list of all APIs of the catalog.',
    path: '/api-docs',
  },
  {
    label: 'A REST API',
    description: 'The Orders API has the type openapi. The tab Definition shows its paths.',
    path: '/catalog/default/api/orders-api/definition',
  },
  {
    label: 'A gRPC API',
    description: 'The Payments API has the type grpc. Its definition is shown as text.',
    path: '/catalog/default/api/payments-api/definition',
  },
  {
    label: 'A service',
    description: 'The tab APIs of a component has the APIs that it provides and consumes.',
    path: '/catalog/default/component/shop-api/apis',
  },
];

/**
 * A portal with the catalog and the API docs plugin. The buttons start the portal at the
 * places that the post is about. Every place is reachable with clicks from every other.
 */
export default function ApiDocsIntroApp() {
  const [place, setPlace] = useState(0);
  return (
    <div>
      <ConfigChoices
        label="Where the portal starts"
        choices={places}
        selected={place}
        onSelect={setPlace}
      />
      <EmbeddedBackstageApp
        key={place}
        title="Portal with API docs"
        features={features}
        extensions={extensions}
        initialPath={places[place].path}
      />
    </div>
  );
}
