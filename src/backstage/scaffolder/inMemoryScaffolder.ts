import { InMemoryCatalogClient } from '@backstage/catalog-client/testUtils';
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
export function inMemoryScaffolder(templates: TemplateEntity[]): FrontendFeature[] {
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
              factory: () => new InMemoryCatalogClient({ entities: [...entities, ...templates] }),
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
