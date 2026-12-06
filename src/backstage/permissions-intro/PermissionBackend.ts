import type { CatalogApi } from '@backstage/catalog-client';
import { parseEntityRef, stringifyEntityRef, type Entity } from '@backstage/catalog-model';
import type { BackstageUserIdentity } from '@backstage/frontend-plugin-api';
import {
  catalogEntityDeletePermission,
  catalogEntityReadPermission,
} from '@backstage/plugin-catalog-common/alpha';
import {
  AuthorizeResult,
  type Permission,
  type PolicyDecision,
} from '@backstage/plugin-permission-common';
import type { PermissionApi } from '@backstage/plugin-permission-react';
import { BrowserCatalogClient } from '../catalog/BrowserCatalogClient';
import { describeConditions, meets } from './catalogConditions';

/** What the policy gets about the request, as in `@backstage/plugin-permission-node`. */
export interface PolicyQuery {
  permission: Permission;
}

/** What the policy gets about the user who asks. */
export interface PolicyQueryUser {
  info: { userEntityRef: string; ownershipEntityRefs: string[] };
}

/** A policy answers one question: may this user do that? */
export interface PermissionPolicy {
  handle(request: PolicyQuery, user?: PolicyQueryUser): Promise<PolicyDecision>;
}

/** A decision of the policy, for the list next to the app. */
export interface Decided {
  /** The name of the permission, like `catalog.entity.delete`. */
  permission: string;
  /** The entity that the question was about, when it was about one. */
  resourceRef?: string;
  result: 'allow' | 'deny' | 'conditional';
  /** The conditions of a conditional decision, as a sentence. */
  conditions?: string;
}

/** How long nobody must ask until the listeners hear about the last decisions. */
const QUIET_MS = 150;

/**
 * Plays the permission backend and the part of the catalog backend that works with it. The
 * permission backend asks the policy. The catalog backend knows its entities, so it is the
 * one that answers whether an entity meets the conditions of a decision.
 */
export class PermissionBackend {
  private user?: PolicyQueryUser;
  private client?: Promise<CatalogApi>;
  private decided: readonly Decided[] = [];
  private readonly listeners = new Set<() => void>();
  private timer?: ReturnType<typeof setTimeout>;

  private readonly entities: Entity[];

  constructor(
    private readonly policy: PermissionPolicy,
    entities: Entity[],
  ) {
    // The catalog backend gives every entity an ID. The dialog that unregisters needs it.
    this.entities = entities.map((entity) => ({
      ...entity,
      metadata: { ...entity.metadata, uid: entity.metadata.uid ?? stringifyEntityRef(entity) },
    }));
  }

  /** A sign-in: the questions that follow are the ones of this user. */
  signIn(identity: BackstageUserIdentity) {
    this.user = { info: identity };
    this.client = undefined;
    this.decided = [];
    this.changed();
  }

  /** The decisions since the sign-in, every one once. The array is new after a change. */
  readonly getDecided = () => this.decided;

  readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  /** The permission API of the app: a plugin asks whether the user may do something. */
  readonly permissionApi: PermissionApi = {
    authorize: async (request) => {
      const decision = await this.policy.handle({ permission: request.permission }, this.user);
      const { name } = request.permission;
      const resourceRef = 'resourceRef' in request ? request.resourceRef : undefined;
      if (decision.result !== AuthorizeResult.CONDITIONAL) {
        this.record({ permission: name, resourceRef, result: resultOf(decision.result) });
        return { result: decision.result };
      }
      // The policy said "for some entities". The plugin asked about one, and gets yes or no.
      const entity = resourceRef ? this.find(resourceRef) : undefined;
      const allowed = entity !== undefined && meets(entity, decision.conditions);
      this.record({ permission: name, resourceRef, result: allowed ? 'allow' : 'deny' });
      return { result: allowed ? AuthorizeResult.ALLOW : AuthorizeResult.DENY };
    },
  };

  /**
   * The catalog API of the app. The catalog backend asks for `catalog.entity.read` before
   * every answer, and leaves out what the user may not read.
   */
  readonly catalogApi: CatalogApi = new Proxy({} as CatalogApi, {
    get: (_, method: keyof CatalogApi) => {
      const client = () =>
        (this.client ??= this.readable().then(
          (entities) => new BrowserCatalogClient({ entities }),
        ));
      if (method === 'streamEntities') {
        // The one method that answers with a stream, and not with a promise.
        return async function* stream(...args: Parameters<CatalogApi['streamEntities']>) {
          yield* (await client()).streamEntities(...args);
        };
      }
      if (method === 'getLocationByRef') {
        // The entities of this catalog are from no registered location.
        return async () => undefined;
      }
      if (method === 'removeEntityByUid') {
        // The button of the app is disabled without the permission. The backend checks
        // again: a request can come from anywhere.
        return async (uid: string) => {
          const entity = this.entities.find((one) => one.metadata.uid === uid);
          const { result } = await this.permissionApi.authorize({
            permission: catalogEntityDeletePermission,
            resourceRef: entity ? stringifyEntityRef(entity) : `component:default/${uid}`,
          });
          if (result !== AuthorizeResult.ALLOW) {
            throw Object.assign(new Error('Unauthorized'), { name: 'NotAllowedError' });
          }
          await (await client()).removeEntityByUid(uid);
        };
      }
      return async (...args: unknown[]) =>
        ((await client())[method] as (...all: unknown[]) => unknown)(...args);
    },
  });

  private async readable(): Promise<Entity[]> {
    const decision = await this.policy.handle(
      { permission: catalogEntityReadPermission },
      this.user,
    );
    const { name } = catalogEntityReadPermission;
    if (decision.result !== AuthorizeResult.CONDITIONAL) {
      this.record({ permission: name, result: resultOf(decision.result) });
      return decision.result === AuthorizeResult.ALLOW ? this.entities : [];
    }
    this.record({
      permission: name,
      result: 'conditional',
      conditions: describeConditions(decision.conditions),
    });
    return this.entities.filter((entity) => meets(entity, decision.conditions));
  }

  private find(entityRef: string): Entity | undefined {
    const ref = stringifyEntityRef(parseEntityRef(entityRef));
    return this.entities.find((entity) => stringifyEntityRef(entity) === ref);
  }

  private record(entry: Decided) {
    const same = (other: Decided) =>
      other.permission === entry.permission && other.resourceRef === entry.resourceRef;
    if (this.decided.some(same)) return;
    this.decided = [...this.decided, entry];
    this.changed();
  }

  /**
   * Tells the listeners once the questions have stopped for a moment. Pages ask while React
   * renders them, and an update of a list at that time would start the page again.
   */
  private changed() {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.listeners.forEach((listener) => listener()), QUIET_MS);
  }
}

function resultOf(result: AuthorizeResult.ALLOW | AuthorizeResult.DENY): 'allow' | 'deny' {
  return result === AuthorizeResult.ALLOW ? 'allow' : 'deny';
}
