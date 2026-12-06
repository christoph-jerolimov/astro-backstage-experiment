import type { JsonValue } from '@backstage/types';

/**
 * The first way needs no code: an entry of `app.extensions` in the `app-config.yaml`. It can
 * set what the extension made configurable. For a page, the blueprint did: a title and a path.
 */
export const statusPageConfig: JsonValue[] = [
  { 'page:status': { config: { title: 'Health', path: '/health' } } },
];
