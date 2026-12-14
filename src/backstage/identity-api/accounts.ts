import type { BackstageUserIdentity, IdentityApi } from '@backstage/frontend-plugin-api';

/** A person who can sign in to the app of the post, with what the auth backend knows. */
export interface Account {
  name: string;
  email?: string;
  userEntityRef: string;
  /** The groups of the user. They own what the user owns. */
  groups: string[];
  /** A real token is signed by the auth backend. A demo user has none. */
  token?: string;
}

export const accounts: Account[] = [
  {
    name: 'Ada',
    email: 'ada@example.com',
    userEntityRef: 'user:default/ada',
    groups: ['group:default/team-web'],
    token: 'token-of-ada',
  },
  {
    name: 'Grace',
    email: 'grace@example.com',
    userEntityRef: 'user:default/grace',
    groups: ['group:default/team-backend', 'group:default/admins'],
    token: 'token-of-grace',
  },
  { name: 'Demo user', userEntityRef: 'user:default/demo', groups: [] },
];

/**
 * The identity API for an account. A sign-in page creates an object like this one after the
 * sign-in, and gives it to the app.
 */
export function createIdentity(account: Account, onSignOut: () => void): IdentityApi {
  return {
    getProfileInfo: async () => ({ displayName: account.name, email: account.email }),
    getBackstageIdentity: async () => ({
      type: 'user',
      userEntityRef: account.userEntityRef,
      ownershipEntityRefs: [account.userEntityRef, ...account.groups],
    }),
    getCredentials: async () => (account.token ? { token: account.token } : {}),
    // A real app loads its start page when this promise resolves, which would replace the
    // post. This promise stays open, and `onSignOut` starts the app of the post again.
    signOut: () => new Promise<void>(() => onSignOut()),
  };
}

/** Whether the user owns what `owner` owns: the user is the owner, or one of their groups. */
export function isOwnedBy(identity: BackstageUserIdentity, owner: string): boolean {
  return identity.ownershipEntityRefs.includes(owner);
}
