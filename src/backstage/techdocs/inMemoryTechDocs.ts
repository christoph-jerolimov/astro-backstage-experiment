import { stringifyEntityRef, type CompoundEntityRef, type Entity } from '@backstage/catalog-model';
import {
  ApiBlueprint,
  coreApis,
  createFrontendModule,
  type FrontendFeature,
} from '@backstage/frontend-plugin-api';
import catalogPlugin from '@backstage/plugin-catalog/alpha';
import { catalogApiRef } from '@backstage/plugin-catalog-react';
import searchPlugin from '@backstage/plugin-search/alpha';
import {
  techdocsApiRef,
  techdocsStorageApiRef,
  type TechDocsApi,
  type TechDocsStorageApi,
} from '@backstage/plugin-techdocs-react';
import techdocsPlugin from '@backstage/plugin-techdocs/alpha';
import { BrowserCatalogClient } from '../catalog/BrowserCatalogClient';
import { entities as catalogEntities } from '../catalog/entities';
import { inMemorySearchModule } from '../search/inMemorySearchModule';
import { pages } from './docs';
import { keepWindowScrollModule } from './keepWindowScrollModule';
import { renderDocsPage } from './renderDocsPage';

/** The entity that has documentation in these apps. */
export const DOCUMENTED = 'component:default/shop-api';

/** The catalog of the other posts. One entity has the annotation that TechDocs looks for. */
export const entities: Entity[] = catalogEntities.map((entity) =>
  stringifyEntityRef(entity) === DOCUMENTED
    ? {
        ...entity,
        metadata: {
          ...entity.metadata,
          annotations: {
            ...entity.metadata.annotations,
            'backstage.io/techdocs-ref': 'dir:.',
          },
        },
      }
    : entity,
);

function entityOf(ref: CompoundEntityRef): Entity {
  const entity = entities.find((other) => stringifyEntityRef(other) === stringifyEntityRef(ref));
  if (!entity || stringifyEntityRef(entity) !== DOCUMENTED) {
    throw new Error(`There is no documentation for ${stringifyEntityRef(ref)}`);
  }
  return entity;
}

const origin = () => window.location.origin;

/** The files of the built documentation that are not pages are in the `public` folder. */
const files = () => `${origin()}${import.meta.env.BASE_URL.replace(/\/$/, '')}/techdocs/`;

/** What the TechDocs backend knows about the documentation of an entity. */
const techdocsApi: TechDocsApi = {
  getApiOrigin: async () => origin(),
  getCookie: async () => ({ expiresAt: new Date(Date.now() + 3600_000).toISOString() }),
  getEntityMetadata: async (ref) => entityOf(ref),
  getTechDocsMetadata: async (ref) => ({
    site_name: entityOf(ref).metadata.title ?? ref.name,
    site_description: entityOf(ref).metadata.description ?? '',
  }),
};

/** The built documentation. A backend reads these files from a bucket, or builds them. */
const techdocsStorageApi: TechDocsStorageApi = {
  getApiOrigin: async () => origin(),
  getStorageUrl: async () => `${origin()}/docs`,
  getBuilder: async () => 'external',
  syncEntityDocs: async () => 'cached',
  // Called for the stylesheets and the images of a page, with their path relative to the page.
  getBaseUrl: async (oldBaseUrl, _ref, path) => new URL(oldBaseUrl, `${files()}${path}`).href,
  getEntityDocs: async (ref, path) => {
    entityOf(ref);
    const page = pages.find((other) => other.path === path.replace(/\/$/, ''));
    if (!page) throw new Error(`Page not found: ${path}`);
    return renderDocsPage(page, pages, `/docs/${ref.namespace}/${ref.kind}/${ref.name}`);
  },
};

/**
 * The reader of TechDocs asks its backend for a cookie before it shows a page, images of the
 * documentation are loaded with that cookie. This fetch API answers the request itself.
 */
const cookieFetchApi = ApiBlueprint.make({
  name: 'fetch',
  params: (defineParams) =>
    defineParams({
      api: coreApis.fetch,
      deps: {},
      factory: () => ({
        fetch: async (input, init) =>
          String(input).endsWith('/.backstage/auth/v1/cookie')
            ? Response.json(await techdocsApi.getCookie())
            : fetch(input, init),
      }),
    }),
});

/**
 * The TechDocs plugin with the documentation of one entity, without a backend. An app adds
 * its own catalog, with an entity that has the annotation for TechDocs.
 */
export const techDocsFeatures: FrontendFeature[] = [
  techdocsPlugin,
  createFrontendModule({
    pluginId: 'techdocs',
    extensions: [
      ApiBlueprint.make({
        params: (defineParams) =>
          defineParams({ api: techdocsApiRef, deps: {}, factory: () => techdocsApi }),
      }),
      ApiBlueprint.make({
        name: 'storage',
        params: (defineParams) =>
          defineParams({ api: techdocsStorageApiRef, deps: {}, factory: () => techdocsStorageApi }),
      }),
    ],
  }),
  createFrontendModule({ pluginId: 'app', extensions: [cookieFetchApi] }),
  keepWindowScrollModule,
];

/** The TechDocs plugin with documentation for one entity of the catalog, without a backend. */
export const inMemoryTechDocs: FrontendFeature[] = [
  catalogPlugin,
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
  ...techDocsFeatures,
  // The reader has a search field for the documentation that it shows.
  searchPlugin,
  inMemorySearchModule,
];

/** The paths of pages of the TechDocs plugin, to start an app there. */
export const techdocsPaths = {
  reader: '/docs/default/component/shop-api',
  entityDocs: (name: string) => `/catalog/default/component/${name}/docs`,
};
