import type { ConfigChoice } from '../embedded/ConfigChoices';

export interface Role extends ConfigChoice {
  /** The names of the permissions that the permission API allows for this viewer. */
  allowed: string[];
}

export const roles: Role[] = [
  {
    label: 'Viewer',
    description: 'A viewer without a permission. The invoices are there for everybody.',
    allowed: [],
  },
  {
    label: 'Accountant',
    description: 'May send reminders: invoices.remind',
    allowed: ['invoices.remind'],
  },
  {
    label: 'Auditor',
    description: 'May read the audit log: invoices.audit',
    allowed: ['invoices.audit'],
  },
  {
    label: 'Admin',
    description: 'Has all three: invoices.remind, invoices.delete and invoices.audit',
    allowed: ['invoices.remind', 'invoices.delete', 'invoices.audit'],
  },
];
