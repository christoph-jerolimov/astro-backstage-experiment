import {
  catalogEntityCreatePermission,
  catalogEntityDeletePermission,
} from '@backstage/plugin-catalog-common/alpha';
import {
  AuthorizeResult,
  isPermission,
  isResourcePermission,
  type PolicyDecision,
} from '@backstage/plugin-permission-common';
import { taskCreatePermission } from '@backstage/plugin-scaffolder-common/alpha';
import { catalogConditions, createCatalogConditionalDecision } from './catalogConditions';
import type { PermissionPolicy, PolicyQuery, PolicyQueryUser } from './PermissionBackend';

/** The policy of a new app: everybody may do everything. */
export class AllowAllPolicy implements PermissionPolicy {
  async handle(): Promise<PolicyDecision> {
    return { result: AuthorizeResult.ALLOW };
  }
}

/** Everybody reads everything. Only its owners unregister an entity. */
export class OwnersChangePolicy implements PermissionPolicy {
  async handle(request: PolicyQuery, user?: PolicyQueryUser): Promise<PolicyDecision> {
    if (isPermission(request.permission, catalogEntityDeletePermission)) {
      return createCatalogConditionalDecision(
        request.permission,
        catalogConditions.isEntityOwner({ claims: user?.info.ownershipEntityRefs ?? [] }),
      );
    }
    return { result: AuthorizeResult.ALLOW };
  }
}

/** Teams, systems and templates are for all. Everything else is for its owners. */
export class OwnersReadPolicy implements PermissionPolicy {
  async handle(request: PolicyQuery, user?: PolicyQueryUser): Promise<PolicyDecision> {
    if (isResourcePermission(request.permission, 'catalog-entity')) {
      return createCatalogConditionalDecision(request.permission, {
        anyOf: [
          catalogConditions.isEntityKind({ kinds: ['Group', 'User', 'System', 'Template'] }),
          catalogConditions.isEntityOwner({ claims: user?.info.ownershipEntityRefs ?? [] }),
        ],
      });
    }
    return { result: AuthorizeResult.ALLOW };
  }
}

/** Only the members of one team create: they run templates and register components. */
export class TeamCreatesPolicy implements PermissionPolicy {
  async handle(request: PolicyQuery, user?: PolicyQueryUser): Promise<PolicyDecision> {
    const creates =
      isPermission(request.permission, catalogEntityCreatePermission) ||
      isPermission(request.permission, taskCreatePermission);
    const inTheTeam = user?.info.ownershipEntityRefs.includes('group:default/team-backend');
    if (creates && !inTheTeam) {
      return { result: AuthorizeResult.DENY };
    }
    return { result: AuthorizeResult.ALLOW };
  }
}
