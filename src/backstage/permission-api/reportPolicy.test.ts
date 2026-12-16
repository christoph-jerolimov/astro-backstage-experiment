import { AuthorizeResult } from '@backstage/plugin-permission-common';
import { describe, expect, it } from 'vitest';
import {
  reportCreatePermission,
  reportDeletePermission,
  reportReadPermission,
} from './reportPermissions';
import { decide } from './reportPolicy';

const guest = 'user:default/guest';

describe('decide', () => {
  it('answers basic permissions without a resource', () => {
    expect(decide({ permission: reportReadPermission }, guest)).toBe(AuthorizeResult.ALLOW);
    expect(decide({ permission: reportCreatePermission }, guest)).toBe(AuthorizeResult.DENY);
  });

  it('lets users delete their own reports', () => {
    const request = (resourceRef: string) => ({ permission: reportDeletePermission, resourceRef });

    expect(decide(request('report:q3'), guest)).toBe(AuthorizeResult.ALLOW);
    expect(decide(request('report:q4'), guest)).toBe(AuthorizeResult.DENY);
    expect(decide(request('report:q4'), 'user:default/ada')).toBe(AuthorizeResult.ALLOW);
    expect(decide(request('report:unknown'), guest)).toBe(AuthorizeResult.DENY);
  });

  it('has no answer for a resource permission without a resource', () => {
    expect(() => decide({ permission: reportDeletePermission }, guest)).toThrow(
      'The permission report.delete needs a resourceRef',
    );
  });
});
