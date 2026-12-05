import catalogPlugin from '@backstage/plugin-catalog/alpha';
import type { JsonValue } from '@backstage/types';
import { catalogPaths, smallCatalog } from '../catalog/catalogConfig';
import { inMemoryCatalogModule } from '../catalog/inMemoryCatalogModule';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { deploymentsPlugin, handbookPlugin } from '../entity-contents/entityContentPlugins';
import { pipelinesPlugin } from './pipelinesPlugin';

const features = [
  catalogPlugin,
  inMemoryCatalogModule,
  deploymentsPlugin,
  handbookPlugin,
  pipelinesPlugin,
];

/** In an `app-config.yaml` this is the list under `app.extensions`. */
const extensions: JsonValue[] = [
  ...smallCatalog,
  {
    'page:catalog/entity': {
      config: {
        // The groups of the app, in the order of their tabs. The list replaces the groups
        // of the catalog, so the overview is a part of it.
        groups: [
          { overview: { title: 'Overview' } },
          // An alias moves the contents of another group here.
          { delivery: { title: 'Delivery', aliases: ['deployment'] } },
          // The contents of this group keep the order of their plugin.
          { guides: { title: 'Guides', aliases: ['documentation'], contentOrder: 'natural' } },
        ],
      },
    },
  },
  // The content of the deployments plugin has no group. The config gives it one.
  { 'entity-content:deployments': { config: { group: 'delivery' } } },
];

export default function EntityPageApp() {
  return (
    <EmbeddedBackstageApp
      title="Entity page app"
      features={features}
      extensions={extensions}
      initialPath={catalogPaths.shopFrontend}
    />
  );
}
