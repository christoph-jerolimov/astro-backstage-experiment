import { ApiBlueprint, createFrontendModule } from '@backstage/frontend-plugin-api';
import { searchApiRef } from '@backstage/plugin-search-react';
import { createInMemorySearchApi } from '../search/inMemorySearchApi';
import { createPagedSearchApi } from './pagedSearchApi';
import { QueryLog, queryLogApiRef } from './queryLogApi';

/**
 * Replaces the search API of the search plugin. The API of the plugin sends every query to
 * the search backend, this one searches a list of documents in the browser.
 */
export const pagedSearchModule = createFrontendModule({
  pluginId: 'search',
  extensions: [
    ApiBlueprint.make({
      name: 'query-log',
      params: (defineParams) =>
        defineParams({ api: queryLogApiRef, deps: {}, factory: () => new QueryLog() }),
    }),
    // Without a name, like the extension of the search plugin. That makes it an override.
    ApiBlueprint.make({
      params: (defineParams) =>
        defineParams({
          api: searchApiRef,
          deps: { queryLog: queryLogApiRef },
          factory: ({ queryLog }) => createPagedSearchApi(createInMemorySearchApi(), queryLog.add),
        }),
    }),
  ],
});
