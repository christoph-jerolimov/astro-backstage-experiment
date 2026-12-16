import type { VisitsApiQueryParams } from '@backstage/plugin-home';

/**
 * The questions that the page asks the visits API, by their name. Every call creates a new
 * object: `VisitsStorageApi` reverses the lists of the query that it gets.
 */
export const visitQueries: { [name: string]: () => VisitsApiQueryParams } = {
  // The two queries of the widgets of the home plugin.
  'Recently visited': () => ({ orderBy: [{ field: 'timestamp', direction: 'desc' }] }),
  'Most visited': () => ({ orderBy: [{ field: 'hits', direction: 'desc' }] }),
  // Only the guides, by their name.
  Guides: () => ({
    filterBy: [{ field: 'pathname', operator: 'contains', value: '/guides/' }],
    orderBy: [{ field: 'name', direction: 'asc' }],
  }),
  'The top visit': () => ({ orderBy: [{ field: 'hits', direction: 'desc' }], limit: 1 }),
};
