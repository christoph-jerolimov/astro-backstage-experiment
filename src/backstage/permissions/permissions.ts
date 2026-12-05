import { createPermission } from '@backstage/plugin-permission-common';

/** May send reminders for invoices that are not paid. */
export const invoiceRemindPermission = createPermission({
  name: 'invoices.remind',
  attributes: { action: 'update' },
});

/** May delete invoices. */
export const invoiceDeletePermission = createPermission({
  name: 'invoices.delete',
  attributes: { action: 'delete' },
});

/** May read who changed which invoice. */
export const invoiceAuditPermission = createPermission({
  name: 'invoices.audit',
  attributes: { action: 'read' },
});
