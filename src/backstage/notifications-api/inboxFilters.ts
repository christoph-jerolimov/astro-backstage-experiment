import type { GetNotificationsOptions } from '@backstage/plugin-notifications';

/** The options for `getNotifications` that the page offers, by their name. */
export const inboxFilters: { [name: string]: GetNotificationsOptions } = {
  All: {},
  Unread: { read: false },
  Saved: { saved: true },
  // `high` and everything above it, which is `critical`.
  'High severity': { minimumSeverity: 'high' },
  'The topic docs': { topic: 'docs' },
  'Text "shop-api"': { search: 'shop-api' },
  // The oldest first, and only two of them. `totalCount` still counts all.
  'The oldest two': { sort: 'created', sortOrder: 'asc', limit: 2 },
};
