import {
  AuthorizeResult,
  isResourcePermission,
  type EvaluatePermissionRequest,
} from '@backstage/plugin-permission-common';
import { reportCreatePermission, reportDeletePermission } from './reportPermissions';

export interface Report {
  /** The reference that a request for a permission names the report with. */
  ref: string;
  title: string;
  /** The entity ref of the user who wrote the report. */
  owner: string;
}

export const reports: Report[] = [
  { ref: 'report:q3', title: 'Third quarter', owner: 'user:default/guest' },
  { ref: 'report:q4', title: 'Fourth quarter', owner: 'user:default/ada' },
];

/**
 * What the policy of a permission backend would decide, for one request of one user:
 * everybody reads, nobody creates, and users delete their own reports.
 */
export function decide(
  { permission, resourceRef }: EvaluatePermissionRequest,
  userEntityRef: string,
): AuthorizeResult.ALLOW | AuthorizeResult.DENY {
  if (isResourcePermission(permission) && !resourceRef) {
    // The backend answers such a request with conditions, like "is the owner". The
    // permission API of Backstage accepts ALLOW and DENY only, and rejects the answer.
    throw new Error(`The permission ${permission.name} needs a resourceRef`);
  }
  if (permission.name === reportCreatePermission.name) {
    return AuthorizeResult.DENY;
  }
  if (permission.name === reportDeletePermission.name) {
    const report = reports.find(({ ref }) => ref === resourceRef);
    return report?.owner === userEntityRef ? AuthorizeResult.ALLOW : AuthorizeResult.DENY;
  }
  return AuthorizeResult.ALLOW;
}
