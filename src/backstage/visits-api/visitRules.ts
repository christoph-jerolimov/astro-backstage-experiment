import type { Visit, VisitsStorageApiOptions } from '@backstage/plugin-home';

/** The guides of the app, by their path. The visit listener does not know their titles. */
export const guides: { [pathname: string]: string } = {
  '/guides/deploying': 'Deploying a service',
  '/guides/testing': 'Testing a service',
};

/**
 * The options of `VisitsStorageApi` that decide about a visit before it is stored. The
 * visit listener calls `save` for every page, these functions run inside of `save`.
 */
export const visitRules: Pick<
  VisitsStorageApiOptions,
  'transformPathname' | 'canSave' | 'enrichVisit'
> = {
  // A step of a guide is a visit of the guide: one entry, and its hits count all steps.
  transformPathname: (pathname) => pathname.replace(/^(\/guides\/[^/]+)\/.*$/, '$1'),
  // The list of the visits is the start page of the app, and the home page shows the
  // visits too. They are not visits themselves.
  canSave: (visit) => visit.pathname !== '/' && visit.pathname !== '/home',
  // What this returns is merged into the visit. Here it replaces the name.
  enrichVisit: (visit) => (guides[visit.pathname] ? { name: guides[visit.pathname] } : {}),
};

/** The key of `VisitsStorageApi` in the storage API, for the guest of the app. */
export const storageKey = '@backstage/plugin-home:visits:user:default/guest';

/** What the user of the app visited before. Fixed times, so that every run starts the same. */
export const earlierVisits: Visit[] = [
  {
    id: 'visit-1',
    name: 'Testing a service',
    pathname: '/guides/testing',
    hits: 2,
    timestamp: Date.parse('2026-12-01T09:30:00Z'),
  },
  {
    id: 'visit-2',
    name: 'Deploying a service',
    pathname: '/guides/deploying',
    hits: 7,
    timestamp: Date.parse('2026-11-28T15:45:00Z'),
  },
];
