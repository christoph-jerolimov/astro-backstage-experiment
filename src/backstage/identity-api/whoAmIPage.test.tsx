import { mockApis, renderInTestApp } from '@backstage/frontend-test-utils';
import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { WhoAmIPage } from './whoAmIPlugin';

describe('the page of the who-am-i plugin', () => {
  it('shows the user of the test, and what that user owns', async () => {
    // Without options the mock is `user:default/test`, with no profile and no token.
    const identityApi = mockApis.identity({
      userEntityRef: 'user:default/grace',
      ownershipEntityRefs: ['user:default/grace', 'group:default/team-backend'],
      displayName: 'Grace',
      token: 'token-of-a-test',
    });

    renderInTestApp(<WhoAmIPage />, { apis: [identityApi] });

    expect((await screen.findByRole('status')).textContent).toBe('Hello, Grace');
    expect(screen.getByRole('figure', { name: 'getCredentials()' }).textContent).toContain(
      '"token": "token-of-a-test"',
    );
    expect(screen.getAllByRole('listitem').map((item) => item.textContent)).toEqual([
      'Shop frontend, of group:default/team-web: not yours',
      'Shop API, of group:default/team-backend: yours',
      'Notes of Ada, of user:default/ada: not yours',
    ]);
  });
});
