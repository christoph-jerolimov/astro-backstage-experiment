import { createPermission } from '@backstage/plugin-permission-common';

/** A basic permission: the answer is the same for all reports. */
export const reportReadPermission = createPermission({
  name: 'report.read',
  attributes: { action: 'read' },
});

export const reportCreatePermission = createPermission({
  name: 'report.create',
  attributes: { action: 'create' },
});

/**
 * A resource permission: the answer depends on the report. A request for it names the
 * report with a `resourceRef`.
 */
export const reportDeletePermission = createPermission({
  name: 'report.delete',
  attributes: { action: 'delete' },
  resourceType: 'report',
});

export const reportPermissions = [
  reportReadPermission,
  reportCreatePermission,
  reportDeletePermission,
];
