import { stringifyEntityRef, type CompoundEntityRef, type Entity } from '@backstage/catalog-model';
import {
  ApiBlueprint,
  createFrontendModule,
  type FrontendFeature,
} from '@backstage/frontend-plugin-api';
import type { SearchResult } from '@backstage/plugin-search-common';
import { searchApiRef } from '@backstage/plugin-search-react';
import searchPlugin from '@backstage/plugin-search/alpha';
import type { JsonValue } from '@backstage/types';
import { BrowserCatalogClient } from '../catalog/BrowserCatalogClient';
import { portalEntities } from '../portal/portalCatalog';
import { catalogWith } from '../scaffolder/inMemoryScaffolder';
import { createInMemorySearchApi } from '../search/inMemorySearchApi';
import { techDocsWith, type DocsSource } from '../techdocs/inMemoryTechDocs';
import { renderDocsHtml } from '../techdocs/renderDocsPage';
import type { BuiltSite, DocsFiles } from './buildDocs';
import deploy from './shop-api/docs/deploy.md?raw';
import index from './shop-api/docs/index.md?raw';
import runbook from './shop-api/docs/runbook.md?raw';
import mkdocs from './shop-api/mkdocs.yml?raw';

/** The entity whose repository has the documentation of these apps. */
export const DOCUMENTED = 'component:default/shop-api';

/** The path of the documentation in the reader of TechDocs. */
export const READER = '/docs/default/component/shop-api';

/** The files of the documentation, as they are in the repository of the shop API. */
export const shopApiFiles: DocsFiles = {
  mkdocs,
  docs: { 'index.md': index, 'deploy.md': deploy, 'runbook.md': runbook },
};

/** The entities of the shop. The file of the shop API has the annotation for TechDocs. */
export const entities: Entity[] = portalEntities.filter((entity) => entity.kind !== 'Template');

/** The built documentation of the shop API, in place of what a TechDocs backend has stored. */
function sourceOf(site: BuiltSite): DocsSource {
  const entity = (ref: CompoundEntityRef) => {
    const found = entities.find((other) => stringifyEntityRef(other) === stringifyEntityRef(ref));
    if (!found || stringifyEntityRef(found) !== DOCUMENTED) {
      throw new Error(`There is no documentation for ${stringifyEntityRef(ref)}`);
    }
    return found;
  };
  return {
    entity,
    site: () => site,
    page: (_ref, path, readerPath) => {
      const page = site.pages.find((other) => other.path === path);
      if (!page) throw new Error(`Page not found: ${path}`);
      return renderDocsHtml({
        page,
        // A page that the navigation of `mkdocs.yml` does not name has no link.
        pages: site.pages.filter((other) => other.listed),
        readerPath,
        article: page.article(readerPath),
      });
    },
  };
}

/** What the search has for the documentation: one document for a section of a page. */
function searchIndexOf(site: BuiltSite): SearchResult[] {
  return site.pages.flatMap((page) =>
    page.sections.map(({ title, anchor, text }) => ({
      type: 'techdocs',
      document: {
        title,
        text,
        location: `${[READER, page.path].filter(Boolean).join('/')}${anchor ? `#${anchor}` : ''}`,
        kind: 'component',
        namespace: 'default',
        name: 'shop-api',
        path: page.path,
      },
    })),
  );
}

/** The catalog, TechDocs and the search of an app, with one built documentation. */
export function docsFeatures(site: BuiltSite): FrontendFeature[] {
  return [
    ...catalogWith(new BrowserCatalogClient({ entities })),
    ...techDocsWith(sourceOf(site)),
    // The reader has a field that searches in the documentation that it shows.
    searchPlugin,
    createFrontendModule({
      pluginId: 'search',
      extensions: [
        ApiBlueprint.make({
          params: (defineParams) =>
            defineParams({
              api: searchApiRef,
              deps: {},
              factory: () => createInMemorySearchApi(searchIndexOf(site)),
            }),
        }),
      ],
    }),
  ];
}

/** In an `app-config.yaml` this is the list under `app.extensions`. */
export const docsExtensions: JsonValue[] = [
  { 'catalog-filter:catalog/list': { config: { initialFilter: 'all' } } },
  { 'catalog-filter:catalog/mode': false },
  { 'catalog-filter:catalog/namespace': false },
  { 'catalog-filter:catalog/processing-status': false },
  { 'entity-card:catalog/has-subcomponents': false },
  // The list of the documentation starts with all of it, not with what the user owns.
  { 'page:techdocs': { config: { initialFilter: 'all' } } },
  // The page of the search plugin is not what this post is about.
  { 'page:search': false },
];
