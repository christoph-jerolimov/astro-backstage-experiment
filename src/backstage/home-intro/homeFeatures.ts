import {
  ApiBlueprint,
  coreApis,
  createFrontendModule,
  type FrontendFeature,
} from '@backstage/frontend-plugin-api';
import catalogPlugin from '@backstage/plugin-catalog/alpha';
import { catalogApiRef } from '@backstage/plugin-catalog-react';
import { VisitsStorageApi, visitsApiRef } from '@backstage/plugin-home';
import homePlugin from '@backstage/plugin-home/alpha';
import { searchApiRef } from '@backstage/plugin-search-react';
import searchPlugin from '@backstage/plugin-search/alpha';
import type { JsonValue } from '@backstage/types';
import { BrowserCatalogClient } from '../catalog/BrowserCatalogClient';
import { MemoryStorage } from '../embedded/MemoryStorage';
import { portalEntities, portalSearchIndex } from '../portal/portalCatalog';
import { createInMemorySearchApi } from '../search/inMemorySearchApi';
import { wideGridLayoutModule } from './wideGridLayoutModule';

// The part of the home plugin that remembers visits reads `global.document`. Bundlers for
// Backstage apps provide `global`, the bundler of this blog does not.
(globalThis as { global?: unknown }).global ??= globalThis;

/**
 * The home plugin, with a catalog and a search next to it: the widgets of the home page show
 * starred entities and visited pages, and one of them is a search field.
 *
 * The home page keeps what a user changes in the storage of the app, and the visits and the
 * starred entities are there too. Every app of the post gets a storage of its own.
 */
export function homeFeaturesWith(storage: MemoryStorage): FrontendFeature[] {
  return [
    homePlugin,
    wideGridLayoutModule,
    catalogPlugin,
    createFrontendModule({
      pluginId: 'catalog',
      extensions: [
        ApiBlueprint.make({
          params: (defineParams) =>
            defineParams({
              api: catalogApiRef,
              deps: {},
              factory: () => new BrowserCatalogClient({ entities: portalEntities }),
            }),
        }),
      ],
    }),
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
    createFrontendModule({
      pluginId: 'app',
      extensions: [
        ApiBlueprint.make({
          name: 'storage',
          params: (defineParams) =>
            defineParams({ api: coreApis.storage, deps: {}, factory: () => storage }),
        }),
      ],
    }),
    // The API of the home plugin that remembers visits, with one option: the home page itself
    // is not a visit. The extension of the plugin is off by default, this one is on.
    createFrontendModule({
      pluginId: 'home',
      extensions: [
        ApiBlueprint.make({
          name: 'visits',
          params: (defineParams) =>
            defineParams({
              api: visitsApiRef,
              deps: { storageApi: coreApis.storage, identityApi: coreApis.identity },
              factory: ({ storageApi, identityApi }) =>
                VisitsStorageApi.create({
                  storageApi,
                  identityApi,
                  canSave: (visit) => visit.pathname !== '/home',
                }),
            }),
        }),
      ],
    }),
  ];
}

/** Entries for `app.extensions` that all apps of the post have. */
export const homeExtensions: JsonValue[] = [
  // The part of the home plugin that tells its visits API about every page a user opens.
  // It is off by default.
  { 'app-root-element:home/visit-listener': true },
  // These two widgets need the internet, or show the time.
  { 'home-page-widget:home/random-joke': false },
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
  { 'catalog-filter:catalog/list': { config: { initialFilter: 'all' } } },
  { 'catalog-filter:catalog/mode': false },
  { 'catalog-filter:catalog/namespace': false },
  { 'catalog-filter:catalog/processing-status': false },
  { 'entity-card:catalog/has-subcomponents': false },
];
