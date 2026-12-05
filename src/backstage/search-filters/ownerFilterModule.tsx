import { createFrontendModule } from '@backstage/frontend-plugin-api';
import { SearchFilter } from '@backstage/plugin-search-react';
import { SearchFilterBlueprint } from '@backstage/plugin-search-react/alpha';

export const ownerFilterModule = createFrontendModule({
  pluginId: 'search',
  extensions: [
    SearchFilterBlueprint.make({
      name: 'owner',
      params: {
        // `SearchFilter` writes the selected value to the filters of the search, as `owner`.
        component: ({ className }) => (
          <SearchFilter.Select
            className={className}
            label="Owner"
            name="owner"
            values={['team-backend', 'team-web']}
          />
        ),
      },
    }),
  ],
});
