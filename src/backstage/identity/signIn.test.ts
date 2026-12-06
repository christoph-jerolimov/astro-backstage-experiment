import { describe, expect, it } from 'vitest';
import { addRelations } from '../portal/addRelations';
import { parseCatalog } from '../portal/parseCatalog';
import { ownershipOf, signIn, type ResolverConfig } from './signIn';

const entities = addRelations(
  parseCatalog(`
apiVersion: backstage.io/v1alpha1
kind: Group
metadata:
  name: team-backend
spec:
  type: team
  parent: engineering
  children: []
---
apiVersion: backstage.io/v1alpha1
kind: Group
metadata:
  name: engineering
spec:
  type: department
  children: [team-backend]
---
apiVersion: backstage.io/v1alpha1
kind: User
metadata:
  name: grace
spec:
  profile:
    email: grace@example.com
  memberOf: [team-backend]
---
apiVersion: backstage.io/v1alpha1
kind: User
metadata:
  name: linus
spec:
  profile:
    email: linus@example.com
  memberOf: []
`),
);

const byEmail: ResolverConfig = { resolver: 'emailMatchingUserEntityProfileEmail' };
const byName: ResolverConfig = { resolver: 'emailLocalPartMatchingUserEntityName' };
const notResolved = /^Failed to sign-in, unable to resolve user identity\./;

describe('signIn', () => {
  it('finds the user with the address of the account', () => {
    const session = signIn({ name: 'Grace', email: 'grace@example.com' }, [byEmail], entities);

    expect(session).toEqual({
      profile: { displayName: 'Grace', email: 'grace@example.com' },
      identity: {
        type: 'user',
        userEntityRef: 'user:default/grace',
        ownershipEntityRefs: ['user:default/grace', 'group:default/team-backend'],
      },
      resolver: 'emailMatchingUserEntityProfileEmail',
      inCatalog: true,
    });
  });

  it('fails when no user has the address', () => {
    const account = { name: 'Linus', email: 'linus@contractor.example' };

    expect(() => signIn(account, [byEmail], entities)).toThrow(notResolved);
    expect(() => signIn(account, [], entities)).toThrow(notResolved);
  });

  it('finds the user by the part of the address before the @', () => {
    const session = signIn(
      { name: 'Linus', email: 'linus@contractor.example' },
      [byName],
      entities,
    );

    expect(session.identity.userEntityRef).toBe('user:default/linus');
    expect(session.identity.ownershipEntityRefs).toEqual(['user:default/linus']);
  });

  it('takes any domain for the name, unless the config has a list of domains', () => {
    const stranger = { name: 'A stranger', email: 'grace@elsewhere.example' };

    expect(signIn(stranger, [byName], entities).identity.userEntityRef).toBe('user:default/grace');
    expect(() =>
      signIn(stranger, [{ ...byName, allowedDomains: ['example.com'] }], entities),
    ).toThrow('Sign-in user email is not from an allowed domain');
  });

  it('asks the resolvers in their order, the first that finds a user decides', () => {
    const linus = { name: 'Linus', email: 'linus@contractor.example' };
    const grace = { name: 'Grace', email: 'grace@example.com' };

    expect(signIn(linus, [byEmail, byName], entities).resolver).toBe(
      'emailLocalPartMatchingUserEntityName',
    );
    expect(signIn(grace, [byEmail, byName], entities).resolver).toBe(
      'emailMatchingUserEntityProfileEmail',
    );
  });

  it('can sign in a person without a user in the catalog, who then owns nothing', () => {
    const stranger = { name: 'A stranger', email: 'mallory@elsewhere.example' };
    const config = { dangerouslyAllowSignInWithoutUserInCatalog: true };

    expect(signIn(stranger, [{ ...byEmail, ...config }], entities)).toMatchObject({
      identity: {
        userEntityRef: 'user:default/mallory@elsewhere.example',
        ownershipEntityRefs: ['user:default/mallory@elsewhere.example'],
      },
      inCatalog: false,
    });
    expect(signIn(stranger, [{ ...byName, ...config }], entities).identity.userEntityRef).toBe(
      'user:default/mallory',
    );
  });
});

describe('ownershipOf', () => {
  it('has the user and the groups of the user, not the groups above them', () => {
    const grace = entities.find((entity) => entity.metadata.name === 'grace')!;

    expect(ownershipOf(grace)).toEqual(['user:default/grace', 'group:default/team-backend']);
  });
});
