import { ApiBlueprint, createFrontendModule } from '@backstage/frontend-plugin-api';
import { techdocsStorageApiRef } from '@backstage/plugin-techdocs-react';
import { pages } from '../techdocs/docs';
import { DOCUMENTED } from '../techdocs/inMemoryTechDocs';
import { InMemoryDocsStorage } from './InMemoryDocsStorage';

/**
 * Replaces the storage API of the TechDocs plugin. The name of the extension is the one
 * that the plugin uses, so this extension takes the place of `api:techdocs/storage`.
 */
const storageApi = ApiBlueprint.make({
  name: 'storage',
  params: (defineParams) =>
    defineParams({
      api: techdocsStorageApiRef,
      deps: {},
      factory: () => {
        const { origin } = window.location;
        return new InMemoryDocsStorage({
          entityRef: DOCUMENTED,
          pages,
          apiOrigin: `${origin}/api/techdocs`,
          // The stylesheet of the pages is a file of this blog, in its `public` folder.
          filesUrl: `${origin}${import.meta.env.BASE_URL.replace(/\/$/, '')}/techdocs/`,
        });
      },
    }),
});

export const docsStorageModule = createFrontendModule({
  pluginId: 'techdocs',
  extensions: [storageApi],
});
