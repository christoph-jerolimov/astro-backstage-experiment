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

/** The documentation of the entities of an app, in place of a TechDocs backend. */
export interface DocsSource {
  /** The entity with documentation. Throws for an entity without. */
  entity(ref: CompoundEntityRef): Entity;
  /** The name and the description of the documentation, from its `mkdocs.yml`. */
  site?(ref: CompoundEntityRef): { name: string; description: string };
  /** The HTML of a built page. `path` is empty for the first page. Throws without a page. */
  page(ref: CompoundEntityRef, path: string, readerPath: string): string;
}

/** The documentation of the shop API, from the pages in `docs.ts`. */
const shopApiDocs: DocsSource = {
  entity: entityOf,
  page: (_ref, path, readerPath) => {
    const page = pages.find((other) => other.path === path);
    if (!page) throw new Error(`Page not found: ${path}`);
    return renderDocsPage(page, pages, readerPath);
  },
};

function techdocsApis(source: DocsSource) {
  /** What the TechDocs backend knows about the documentation of an entity. */
  const techdocsApi: TechDocsApi = {
    getApiOrigin: async () => origin(),
    getCookie: async () => ({ expiresAt: new Date(Date.now() + 3600_000).toISOString() }),
    getEntityMetadata: async (ref) => source.entity(ref),
    getTechDocsMetadata: async (ref) => {
      const entity = source.entity(ref);
      const site = source.site?.(ref);
      return {
        site_name: site?.name ?? entity.metadata.title ?? ref.name,
        site_description: site?.description ?? entity.metadata.description ?? '',
      };
    },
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
      source.entity(ref);
      return source.page(
        ref,
        path.replace(/\/$/, ''),
        `/docs/${ref.namespace}/${ref.kind}/${ref.name}`,
      );
    },
  };
  return { techdocsApi, techdocsStorageApi };
}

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
            ? Response.json({ expiresAt: new Date(Date.now() + 3600_000).toISOString() })
            : fetch(input, init),
      }),
    }),
});

/**
 * The TechDocs plugin without a backend, with the documentation of a source. An app adds
 * its own catalog, with entities that have the annotation for TechDocs.
 */
export function techDocsWith(source: DocsSource): FrontendFeature[] {
  const { techdocsApi, techdocsStorageApi } = techdocsApis(source);
  return [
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
            defineParams({
              api: techdocsStorageApiRef,
              deps: {},
              factory: () => techdocsStorageApi,
            }),
        }),
      ],
    }),
    createFrontendModule({ pluginId: 'app', extensions: [cookieFetchApi] }),
    keepWindowScrollModule,
  ];
}

/** The TechDocs plugin with the documentation of the shop API, without a backend. */
export const techDocsFeatures: FrontendFeature[] = techDocsWith(shopApiDocs);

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
