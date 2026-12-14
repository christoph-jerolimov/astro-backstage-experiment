import type { EntityPresentationApi } from '@backstage/plugin-catalog-react';

/** One title that the API had for an entity, and where it came from. */
export interface PresentationStep {
  from: 'snapshot' | 'update$';
  title: string;
}

/**
 * Asks the API for the presentation of an entity, and reports every title that it gets: the
 * one of the snapshot at once, the ones of the updates later. Returns a function that stops.
 */
export function watchPresentation(
  api: EntityPresentationApi,
  entityRef: string,
  onStep: (step: PresentationStep) => void,
): () => void {
  const presentation = api.forEntity(entityRef);
  // The snapshot is there at once. For a ref that the API sees for the first time, it only
  // has what the ref says.
  onStep({ from: 'snapshot', title: presentation.snapshot.primaryTitle });
  // An API that loads the entity sends the better snapshot here. Without something to
  // load there is no `update$`.
  const subscription = presentation.update$?.subscribe((snapshot) =>
    onStep({ from: 'update$', title: snapshot.primaryTitle }),
  );
  return () => subscription?.unsubscribe();
}
