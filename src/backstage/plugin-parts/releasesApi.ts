import { createApiRef } from '@backstage/frontend-plugin-api';

export interface Release {
  /** The name of the component in the catalog. */
  component: string;
  version: string;
  /** When the version went to production, as a text. */
  when: string;
  /** What changed, in one line. */
  change: string;
}

/** The API of the plugin for its own extensions: all of them ask it for the releases. */
export interface ReleasesApi {
  /** All releases, the newest first. */
  getReleases(): Release[];
  /** The releases of one component, the newest first. */
  getReleasesOf(component: string): Release[];
  /** No releases until this day, or `undefined` when there is no freeze. */
  getFreeze(): string | undefined;
}

export const releasesApiRef = createApiRef<ReleasesApi>().with({
  id: 'releases',
  pluginId: 'releases',
});

export const releases: Release[] = [
  { component: 'shop-frontend', version: 'v128', when: '2 hours ago', change: 'New checkout' },
  { component: 'shop-api', version: 'v42', when: 'yesterday', change: 'Faster search' },
  { component: 'shop-frontend', version: 'v127', when: '2 days ago', change: 'Dark theme' },
  { component: 'invoice-worker', version: 'v9', when: '3 days ago', change: 'PDF invoices' },
  { component: 'shop-api', version: 'v41', when: 'last week', change: 'Orders endpoint' },
];

/** In a real plugin the releases come from a backend. Here they are a constant. */
export function createReleasesApi(
  options: { freeze?: string } = { freeze: 'Monday' },
): ReleasesApi {
  return {
    getReleases: () => releases,
    getReleasesOf: (component) => releases.filter((release) => release.component === component),
    getFreeze: () => options.freeze,
  };
}
