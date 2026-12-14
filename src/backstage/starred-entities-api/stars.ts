import type { StarredEntitiesApi } from '@backstage/plugin-catalog-react';

/**
 * The starred entities as they are now. The observable of the API sends the current set to
 * every new subscriber, the first value is enough.
 */
export function readStarred(api: StarredEntitiesApi): Promise<Set<string>> {
  return new Promise((resolve, reject) => {
    const subscription = api.starredEntitie$().subscribe({
      next(starred) {
        resolve(starred);
        // Not before `subscribe` has returned: the first value arrives while it runs.
        queueMicrotask(() => subscription.unsubscribe());
      },
      error: reject,
    });
  });
}

/** Removes all stars. The API can only toggle, so every starred entity is toggled once. */
export async function removeAllStars(api: StarredEntitiesApi): Promise<void> {
  for (const entityRef of await readStarred(api)) {
    await api.toggleStarred(entityRef);
  }
}
