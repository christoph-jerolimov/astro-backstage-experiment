import { InMemoryCatalogClient } from '@backstage/catalog-client/testUtils';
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
import { entities } from '../catalog/entities';
import { InMemoryScaffolderApi } from './InMemoryScaffolderApi';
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
    catalogPlugin,
    createFrontendModule({
      pluginId: 'catalog',
      extensions: [
        ApiBlueprint.make({
          params: (defineParams) =>
            defineParams({
              api: catalogApiRef,
              deps: {},
              factory: () => new InMemoryCatalogClient({ entities: all }),
            }),
        }),
      ],
    }),
    scaffolderPlugin,
    createFrontendModule({
      pluginId: 'scaffolder',
      extensions: [
        ApiBlueprint.make({
          params: (defineParams) =>
            defineParams({
              api: scaffolderApiRef,
              deps: { identityApi: coreApis.identity },
              factory: ({ identityApi }) => new InMemoryScaffolderApi(templates, identityApi),
            }),
        }),
      ],
    }),
    scrollTargetModule,
  ];
}
