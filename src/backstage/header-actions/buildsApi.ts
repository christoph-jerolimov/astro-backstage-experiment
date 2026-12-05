import { createApiRef } from '@backstage/frontend-plugin-api';

export interface Build {
  id: number;
  status: 'succeeded' | 'running' | 'cancelled';
}

export interface BuildsApi {
  /** Returns the same array until a build is triggered or cancelled, newest build first. */
  getBuilds(): Build[];
  trigger(): void;
  cancelRunning(): void;
  subscribe(listener: () => void): () => void;
}

export const buildsApiRef = createApiRef<BuildsApi>().with({ id: 'builds', pluginId: 'builds' });

/** Keeps the builds in memory, a new build stays in the running state. */
export function createInMemoryBuildsApi(succeeded = 2): BuildsApi {
  let nextId = 1;
  let builds: Build[] = [];
  for (let i = 0; i < succeeded; i++) {
    builds = [{ id: nextId++, status: 'succeeded' }, ...builds];
  }
  const listeners = new Set<() => void>();

  const update = (next: Build[]) => {
    builds = next;
    for (const listener of [...listeners]) {
      listener();
    }
  };

  return {
    getBuilds: () => builds,
    trigger() {
      update([{ id: nextId++, status: 'running' }, ...builds]);
    },
    cancelRunning() {
      if (builds.some((build) => build.status === 'running')) {
        update(
          builds.map((build) =>
            build.status === 'running' ? { ...build, status: 'cancelled' } : build,
          ),
        );
      }
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}
