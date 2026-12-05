import { ApiBlueprint, createFrontendModule } from '@backstage/frontend-plugin-api';
import { searchApiRef } from '@backstage/plugin-search-react';
import { createInMemorySearchApi } from './inMemorySearchApi';

/** Replaces the search API of the search plugin, there is no search backend to ask. */
export const inMemorySearchModule = createFrontendModule({
  pluginId: 'search',
  extensions: [
    ApiBlueprint.make({
      params: (defineParams) =>
        defineParams({
          api: searchApiRef,
          deps: {},
          factory: () => createInMemorySearchApi(),
        }),
    }),
  ],
});
