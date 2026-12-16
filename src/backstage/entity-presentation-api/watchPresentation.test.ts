import type {
  EntityPresentationApi,
  EntityRefPresentationSnapshot,
} from '@backstage/plugin-catalog-react';
import { describe, expect, it } from 'vitest';
import { watchPresentation, type PresentationStep } from './watchPresentation';

type Next = (snapshot: EntityRefPresentationSnapshot) => void;

/** An API with a snapshot from the ref, and updates that the test sends. */
function fakeApi(options: { updates: boolean }) {
  const listeners = new Set<Next>();
  const api: EntityPresentationApi = {
    forEntity(entityOrRef) {
      const entityRef = String(entityOrRef);
      const snapshot = { entityRef, primaryTitle: entityRef.split('/')[1] };
      return {
        snapshot,
        promise: Promise.resolve(snapshot),
        update$: options.updates
          ? ({
              subscribe(next: Next) {
                listeners.add(next);
                return { unsubscribe: () => listeners.delete(next), closed: false };
              },
            } as unknown as NonNullable<ReturnType<EntityPresentationApi['forEntity']>['update$']>)
          : undefined,
      };
    },
  };
  const send = (primaryTitle: string) =>
    listeners.forEach((next) => next({ entityRef: 'group:default/team-web', primaryTitle }));
  return { api, send };
}

describe('watchPresentation', () => {
  it('reports the snapshot at once and the updates later, until it is stopped', () => {
    const { api, send } = fakeApi({ updates: true });
    const steps: PresentationStep[] = [];
    const stop = watchPresentation(api, 'group:default/team-web', (step) => steps.push(step));
    expect(steps).toEqual([{ from: 'snapshot', title: 'team-web' }]);

    send('Team Web');
    expect(steps).toEqual([
      { from: 'snapshot', title: 'team-web' },
      { from: 'update$', title: 'Team Web' },
    ]);

    stop();
    send('Team Web 2');
    expect(steps).toHaveLength(2);
  });

  it('works with an API that has no updates', () => {
    const { api } = fakeApi({ updates: false });
    const steps: PresentationStep[] = [];
    const stop = watchPresentation(api, 'group:default/team-web', (step) => steps.push(step));
    expect(steps).toEqual([{ from: 'snapshot', title: 'team-web' }]);
    stop();
  });
});
