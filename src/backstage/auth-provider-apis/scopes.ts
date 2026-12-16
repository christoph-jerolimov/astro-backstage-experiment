import type { OAuthScope } from '@backstage/frontend-plugin-api';

/** Scopes come as a list or as one string, with spaces or commas between them. */
export function normalizeScopes(scope?: OAuthScope): Set<string> {
  if (!scope) return new Set();
  return new Set(Array.isArray(scope) ? scope : scope.split(/[\s|,]/).filter(Boolean));
}

/** Whether a session with the granted scopes is enough for a request. */
export function hasScopes(granted: Set<string>, wanted: Set<string>): boolean {
  return [...wanted].every((scope) => granted.has(scope));
}
