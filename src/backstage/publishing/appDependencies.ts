import * as costs from './costs';
import * as notes from './notes';
import * as onCall from './onCall';
import * as releases from './releases';

/** The entry module of a package, as the discovery of an app sees it. */
export interface DiscoveredModule {
  /** The name of the package. `app.packages` can include or exclude it. */
  name: string;
  /** The default export of the package. The discovery takes it when it is a feature. */
  default?: unknown;
}

/**
 * The frontend plugins among the dependencies of the app. In a real app, the Backstage CLI
 * writes this list when it builds the app. It reads the `package.json` of the app for it.
 */
export const dependencies: DiscoveredModule[] = [
  { name: '@acme/backstage-plugin-releases', default: releases.default },
  { name: '@internal/backstage-plugin-on-call', default: onCall.default },
  { name: '@acme/backstage-plugin-costs', default: costs.default },
  // This package has no default export.
  { name: '@acme/backstage-plugin-notes', default: (notes as { default?: unknown }).default },
];

/**
 * Puts the list where `createApp` looks for it. An app reads it only when its config has
 * `app.packages`, so the other apps of this blog do not see these plugins.
 */
export function installDiscoveredPackages() {
  (window as unknown as Record<string, unknown>)['__@backstage/discovered__'] = {
    modules: dependencies,
  };
}
