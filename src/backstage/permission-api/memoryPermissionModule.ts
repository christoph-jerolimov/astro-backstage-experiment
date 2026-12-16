import {
  ApiBlueprint,
  coreApis,
  createApiRef,
  createFrontendModule,
  type IdentityApi,
} from '@backstage/frontend-plugin-api';
import type {
  EvaluatePermissionRequest,
  EvaluatePermissionResponse,
} from '@backstage/plugin-permission-common';
import { permissionApiRef, type PermissionApi } from '@backstage/plugin-permission-react';
import { decide } from './reportPolicy';

/** The calls of `authorize` so far. Not a part of Backstage, the page of the app shows them. */
export interface PermissionLog {
  getCalls(): string[];
  subscribe(listener: () => void): () => void;
}

export const permissionLogApiRef = createApiRef<PermissionLog>().with({
  id: 'plugin.app.permission-log',
  pluginId: 'app',
});

/**
 * A permission API without a backend. The API of Backstage sends the request and the token
 * of the user to the permission backend, where a policy decides. This one asks the identity
 * API for the user, and decides in the browser.
 */
class MemoryPermissionApi implements PermissionApi, PermissionLog {
  #calls: string[] = [];
  #listeners = new Set<() => void>();

  constructor(private readonly identityApi: IdentityApi) {}

  async authorize(request: EvaluatePermissionRequest): Promise<EvaluatePermissionResponse> {
    const { userEntityRef } = await this.identityApi.getBackstageIdentity();
    const call = [request.permission.name, request.resourceRef].filter(Boolean).join(' for ');
    try {
      const result = decide(request, userEntityRef);
      this.#log(`${call}: ${result}`);
      return { result };
    } catch (error) {
      this.#log(`${call}: rejected`);
      throw error;
    }
  }

  getCalls = () => this.#calls;

  subscribe = (listener: () => void) => {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  };

  #log(call: string) {
    // A new array for every call: React compares the lists to know when to render.
    this.#calls = [...this.#calls, call];
    this.#listeners.forEach((listener) => listener());
  }
}

export const memoryPermissionModule = createFrontendModule({
  pluginId: 'app',
  extensions: [
    // The same name as the extension of the app plugin, `api:app/permission`: an override.
    ApiBlueprint.make({
      name: 'permission',
      params: (defineParams) =>
        defineParams({
          api: permissionApiRef,
          deps: { identity: coreApis.identity },
          factory: ({ identity }) => new MemoryPermissionApi(identity),
        }),
    }),
    ApiBlueprint.make({
      name: 'permission-log',
      params: (defineParams) =>
        defineParams({
          api: permissionLogApiRef,
          // The log is the permission API of this module, behind a second ref.
          deps: { permission: permissionApiRef },
          factory: ({ permission }) => permission as MemoryPermissionApi,
        }),
    }),
  ],
});
