import { InMemoryCatalogClient } from '@backstage/catalog-client/testUtils';
import { parseEntityRef, type CompoundEntityRef } from '@backstage/catalog-model';
import {
  ApiBlueprint,
  coreApis,
  createFrontendModule,
  type FrontendFeature,
} from '@backstage/frontend-plugin-api';
import catalogPlugin from '@backstage/plugin-catalog/alpha';
import { catalogApiRef } from '@backstage/plugin-catalog-react';
import homePlugin from '@backstage/plugin-home/alpha';
import { scaffolderApiRef } from '@backstage/plugin-scaffolder-react';
import scaffolderPlugin from '@backstage/plugin-scaffolder/alpha';
import { searchApiRef } from '@backstage/plugin-search-react';
import searchPlugin from '@backstage/plugin-search/alpha';
import { portalEntities, portalSearchIndex, portalTemplates } from '../portal/portalCatalog';
import { InMemoryScaffolderApi } from '../scaffolder/InMemoryScaffolderApi';
import { scrollTargetModule } from '../scaffolder/scrollTargetModule';
import { createInMemorySearchApi } from '../search/inMemorySearchApi';
import { RequestLog } from './requestLog';

/** The requests of the app of this post. The list below the app shows them. */
export const requestLog = new RequestLog();

function pathOf(ref: string | CompoundEntityRef): string {
  const { kind, namespace, name } = typeof ref === 'string' ? parseEntityRef(ref) : ref;
  return `${kind.toLowerCase()}/${namespace}/${name}`;
}

// The clients answer from memory, as in the other posts. The routes are the requests that
// the real clients of the plugins send for the same calls.

const catalogModule = createFrontendModule({
  pluginId: 'catalog',
  extensions: [
    ApiBlueprint.make({
      params: (defineParams) =>
        defineParams({
          api: catalogApiRef,
          deps: {},
          factory: () =>
            requestLog.logged('catalog', new InMemoryCatalogClient({ entities: portalEntities }), {
              getEntities: () => 'GET /entities',
              queryEntities: () => 'GET /entities/by-query',
              getEntitiesByRefs: () => 'POST /entities/by-refs',
              getEntityByRef: (ref) => `GET /entities/by-name/${pathOf(ref)}`,
              getEntityAncestors: ({ entityRef }) =>
                `GET /entities/by-name/${pathOf(entityRef)}/ancestry`,
              getEntityFacets: () => 'GET /entity-facets',
            }),
        }),
    }),
  ],
});

const scaffolderModule = createFrontendModule({
  pluginId: 'scaffolder',
  extensions: [
    ApiBlueprint.make({
      params: (defineParams) =>
        defineParams({
          api: scaffolderApiRef,
          deps: { identityApi: coreApis.identity },
          factory: ({ identityApi }) =>
            requestLog.logged(
              'scaffolder',
              new InMemoryScaffolderApi(portalTemplates, identityApi),
              {
                getTemplateParameterSchema: (templateRef) => {
                  const { kind, namespace, name } = parseEntityRef(templateRef);
                  return `GET /v2/templates/${namespace}/${kind.toLowerCase()}/${name}/parameter-schema`;
                },
                scaffold: () => 'POST /v2/tasks',
                listTasks: () => 'GET /v2/tasks',
                getTask: (taskId) => `GET /v2/tasks/${taskId}`,
                streamLogs: ({ taskId }) => `GET /v2/tasks/${taskId}/eventstream`,
              },
            ),
        }),
    }),
  ],
});

const searchModule = createFrontendModule({
  pluginId: 'search',
  extensions: [
    ApiBlueprint.make({
      params: (defineParams) =>
        defineParams({
          api: searchApiRef,
          deps: {},
          factory: () =>
            requestLog.logged('search', createInMemorySearchApi(portalSearchIndex), {
              query: ({ term }) => `GET /query?term=${encodeURIComponent(term)}`,
            }),
        }),
    }),
  ],
});

export interface PluginChoice {
  /** The ID of the plugin. */
  id: string;
  label: string;
  /** What the plugin adds to the app, in a few words. */
  adds: string;
  /** The package of the plugin and the name of its import in the code of an app. */
  packageName: string;
  importName: string;
  /** The path of the page of the plugin. */
  path: string;
  /** The ID of a plugin that this one can't work without. */
  needs?: string;
  features: FrontendFeature[];
}

/** The plugins that a reader can install in the app of this post. */
export const pluginChoices: PluginChoice[] = [
  {
    id: 'home',
    label: 'Home',
    adds: 'a home page',
    packageName: '@backstage/plugin-home/alpha',
    importName: 'homePlugin',
    path: '/home',
    features: [homePlugin],
  },
  {
    id: 'catalog',
    label: 'Catalog',
    adds: 'the list of entities and their pages',
    packageName: '@backstage/plugin-catalog/alpha',
    importName: 'catalogPlugin',
    path: '/catalog',
    features: [catalogPlugin, catalogModule],
  },
  {
    id: 'scaffolder',
    label: 'Scaffolder',
    adds: 'the templates',
    packageName: '@backstage/plugin-scaffolder/alpha',
    importName: 'scaffolderPlugin',
    path: '/create',
    // The templates are entities, the scaffolder reads them from the catalog.
    needs: 'catalog',
    features: [scaffolderPlugin, scaffolderModule, scrollTargetModule],
  },
  {
    id: 'search',
    label: 'Search',
    adds: 'the search page',
    packageName: '@backstage/plugin-search/alpha',
    importName: 'searchPlugin',
    path: '/search',
    features: [searchPlugin, searchModule],
  },
];

/** The file of an app that installs these plugins, as text. */
export function appSource(plugins: PluginChoice[]): string {
  const imports = plugins.map(
    (plugin) => `import ${plugin.importName} from '${plugin.packageName}';`,
  );
  const names = plugins.map((plugin) => plugin.importName).join(', ');
  return [
    "import { createApp } from '@backstage/frontend-defaults';",
    ...imports,
    '',
    'const app = createApp({',
    `  features: [${names}],`,
    '});',
    '',
    'export default app.createRoot();',
  ].join('\n');
}
