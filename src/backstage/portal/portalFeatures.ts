import {
  ApiBlueprint,
  createFrontendModule,
  type FrontendFeature,
} from '@backstage/frontend-plugin-api';
import homePlugin from '@backstage/plugin-home/alpha';
import { searchApiRef } from '@backstage/plugin-search-react';
import searchPlugin from '@backstage/plugin-search/alpha';
import type { JsonValue } from '@backstage/types';
import { inMemoryScaffolder } from '../scaffolder/inMemoryScaffolder';
import { createInMemorySearchApi } from '../search/inMemorySearchApi';
import { portalEntities, portalSearchIndex, portalTemplates } from './portalCatalog';

/**
 * The plugins of a small developer portal, all without a backend: the home page, the catalog,
 * the scaffolder and the search. Modules replace the APIs that would ask a backend.
 */
export const portalFeatures: FrontendFeature[] = [
  homePlugin,
  // The catalog plugin and the scaffolder plugin, with the entities and the template.
  ...inMemoryScaffolder(portalTemplates, portalEntities),
  searchPlugin,
  createFrontendModule({
    pluginId: 'search',
    extensions: [
      ApiBlueprint.make({
        params: (defineParams) =>
          defineParams({
            api: searchApiRef,
            deps: {},
            factory: () => createInMemorySearchApi(portalSearchIndex),
          }),
      }),
    ],
  }),
];

/** Entries for `app.extensions` of the portal: what the pages of the plugins show. */
export const portalExtensions: JsonValue[] = [
  // The home page: two widgets, and none that need a backend or show the time.
  { 'home-page-widget:home/random-joke': false },
  { 'home-page-widget:home/most-visited': false },
  { 'home-page-widget:home/recently-visited': false },
  { 'home-page-widget:home/world-clock': false },
  {
    'home-page-widget:home/toolkit': {
      config: {
        tools: [
          { label: 'Chat', url: 'https://chat.example.com' },
          { label: 'Pipelines', url: 'https://ci.example.com' },
          { label: 'Dashboards', url: 'https://dashboards.example.com' },
        ],
      },
    },
  },
  {
    'page:home': {
      config: {
        defaultConfig: [
          { component: 'HomePageToolkit', column: 0, row: 0, width: 6, height: 3 },
          { component: 'HomePageStarredEntities', column: 6, row: 0, width: 6, height: 3 },
        ],
      },
    },
  },
  // The catalog: everybody is a guest here and owns nothing, so the list starts with all.
  { 'catalog-filter:catalog/list': { config: { initialFilter: 'all' } } },
  { 'catalog-filter:catalog/mode': false },
  { 'catalog-filter:catalog/namespace': false },
  { 'catalog-filter:catalog/processing-status': false },
  { 'entity-card:catalog/has-subcomponents': false },
  // The scaffolder: only the pages that work without a backend.
  { 'sub-page:scaffolder/actions': false },
  { 'sub-page:scaffolder/editor': false },
  { 'sub-page:scaffolder/templating-extensions': false },
  { 'sub-page:scaffolder/templates': { config: { enableBackstageUi: true } } },
];
