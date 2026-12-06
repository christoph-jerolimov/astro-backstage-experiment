import type { CatalogApi } from '@backstage/catalog-client';
import type { Entity } from '@backstage/catalog-model';
import {
  ApiBlueprint,
  coreApis,
  createFrontendModule,
  type FrontendFeature,
} from '@backstage/frontend-plugin-api';
import catalogPlugin from '@backstage/plugin-catalog/alpha';
import { catalogApiRef } from '@backstage/plugin-catalog-react';
import { scaffolderApiRef } from '@backstage/plugin-scaffolder-react';
import scaffolderPlugin from '@backstage/plugin-scaffolder/alpha';
import { BrowserCatalogClient } from '../catalog/BrowserCatalogClient';
import { entities } from '../catalog/entities';
import { InMemoryScaffolderApi, type BrowserAction } from './InMemoryScaffolderApi';
import { scrollTargetModule } from './scrollTargetModule';
import type { TemplateEntity } from './templateEntity';

/**
 * The scaffolder plugin with the templates of an app, and without a backend. The scaffolder
 * finds its templates in the catalog, they are entities. It asks the scaffolder backend for
 * the form of a template and to run it. Two modules replace the two APIs.
 */
export function inMemoryScaffolder(
  templates: TemplateEntity[],
  // The other entities of the catalog. A template that is among them is not added again.
  catalog: Entity[] = entities,
): FrontendFeature[] {
  const all = [...catalog.filter((entity) => entity.kind !== 'Template'), ...templates];
  return [
    catalogWith(new BrowserCatalogClient({ entities: all })),
    ...scaffolderWith(templates),
  ].flat();
}

/** The catalog plugin, with a client that answers in the browser. */
export function catalogWith(client: CatalogApi): FrontendFeature[] {
  return [
    catalogPlugin,
    createFrontendModule({
      pluginId: 'catalog',
      extensions: [
        ApiBlueprint.make({
          params: (defineParams) =>
            defineParams({
              api: catalogApiRef,
              deps: {},
              factory: () => client,
            }),
        }),
      ],
    }),
  ];
}

/**
 * The scaffolder plugin, with an API that runs the templates in the browser. The actions are
 * the ones that do something there, see `InMemoryScaffolderApi`.
 */
export function scaffolderWith(
  templates: TemplateEntity[],
  actions: { [id: string]: BrowserAction } = {},
): FrontendFeature[] {
  return [
    scaffolderPlugin,
    createFrontendModule({
      pluginId: 'scaffolder',
      extensions: [
        ApiBlueprint.make({
          params: (defineParams) =>
            defineParams({
              api: scaffolderApiRef,
              deps: { identityApi: coreApis.identity },
              factory: ({ identityApi }) =>
                new InMemoryScaffolderApi(templates, identityApi, actions),
            }),
        }),
      ],
    }),
    scrollTargetModule,
  ];
}
