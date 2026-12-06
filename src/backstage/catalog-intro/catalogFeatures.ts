import type { Entity } from '@backstage/catalog-model';
import {
  ApiBlueprint,
  createFrontendModule,
  type FrontendFeature,
} from '@backstage/frontend-plugin-api';
import catalogGraphPlugin from '@backstage/plugin-catalog-graph/alpha';
import { catalogApiRef } from '@backstage/plugin-catalog-react';
import catalogPlugin from '@backstage/plugin-catalog/alpha';
import orgPlugin from '@backstage/plugin-org/alpha';
import type { JsonValue } from '@backstage/types';
import { BrowserCatalogClient } from '../catalog/BrowserCatalogClient';

/**
 * The catalog as a new Backstage app has it: the catalog plugin, the org plugin with its
 * cards for teams and people, and the catalog graph plugin with a picture of the relations.
 * A module answers the requests of the catalog from a list of entities.
 */
export function catalogFeaturesOf(entities: Entity[]): FrontendFeature[] {
  return [
    catalogPlugin,
    orgPlugin,
    catalogGraphPlugin,
    createFrontendModule({
      pluginId: 'catalog',
      extensions: [
        ApiBlueprint.make({
          params: (defineParams) =>
            defineParams({
              api: catalogApiRef,
              deps: {},
              factory: () => new BrowserCatalogClient({ entities }),
            }),
        }),
      ],
    }),
  ];
}

/** In an `app-config.yaml` this is the list under `app.extensions`. */
export const catalogExtensions: JsonValue[] = [
  // Everybody is a guest here and owns nothing, so the list starts with all entities.
  { 'catalog-filter:catalog/list': { config: { initialFilter: 'all' } } },
  { 'catalog-filter:catalog/mode': false },
  { 'catalog-filter:catalog/namespace': false },
  { 'catalog-filter:catalog/processing-status': false },
  { 'entity-card:catalog/has-subcomponents': false },
  // The picture of the relations zooms with the mouse wheel. In a post, the wheel scrolls.
  { 'entity-card:catalog-graph/relations': { config: { zoom: 'disabled' } } },
];
