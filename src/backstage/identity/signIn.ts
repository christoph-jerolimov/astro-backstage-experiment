import {
  RELATION_MEMBER_OF,
  stringifyEntityRef,
  type Entity,
  type UserEntity,
} from '@backstage/catalog-model';
import type { BackstageUserIdentity, ProfileInfo } from '@backstage/frontend-plugin-api';

/** An account at the auth provider. The provider knows a name and an e-mail address. */
export interface Account {
  name: string;
  email: string;
}

/** The sign-in resolvers of the auth backend that this file has, by their names in the config. */
export type ResolverName =
  'emailMatchingUserEntityProfileEmail' | 'emailLocalPartMatchingUserEntityName';

/** An entry of `signIn.resolvers` in the config of an auth provider. */
export interface ResolverConfig {
  resolver: ResolverName;
  allowedDomains?: string[];
  dangerouslyAllowSignInWithoutUserInCatalog?: boolean;
}

/** What the auth backend answers after a sign-in. */
export interface Session {
  /** What the provider knows about the person. */
  profile: ProfileInfo;
  /** Who the person is in Backstage. */
  identity: BackstageUserIdentity;
  /** The resolver that found the user. */
  resolver: ResolverName;
  /** Whether the catalog has an entity for the user. */
  inCatalog: boolean;
}

class NotFoundError extends Error {
  name = 'NotFoundError';
}

const NOT_RESOLVED =
  'Failed to sign-in, unable to resolve user identity. Please verify that your catalog ' +
  'contains the expected User entities that would match your configured sign-in resolver.';

const isUser = (entity: Entity): entity is UserEntity => entity.kind === 'User';

/** The user and the groups that the user is a direct member of. They own what the user owns. */
export function ownershipOf(user: Entity): string[] {
  const groups = (user.relations ?? [])
    .filter((relation) => relation.type === RELATION_MEMBER_OF)
    .map((relation) => relation.targetRef);
  return [stringifyEntityRef(user), ...groups];
}

/** The answer for a person without an entity: a reference to a user that owns only itself. */
function withoutEntity(name: string): BackstageUserIdentity {
  const userEntityRef = stringifyEntityRef({ kind: 'User', namespace: 'default', name });
  return { type: 'user', userEntityRef, ownershipEntityRefs: [userEntityRef] };
}

/** Looks for the one user that a resolver asks for, as the auth backend does in the catalog. */
function signInWithCatalogUser(
  users: UserEntity[],
  matches: (user: UserEntity) => boolean,
  fallbackName: string | undefined,
): { identity: BackstageUserIdentity; inCatalog: boolean } {
  const found = users.filter(matches);
  if (found.length === 1) {
    const [user] = found;
    return {
      identity: {
        type: 'user',
        userEntityRef: stringifyEntityRef(user),
        ownershipEntityRefs: ownershipOf(user),
      },
      inCatalog: true,
    };
  }
  if (found.length === 0 && fallbackName !== undefined) {
    return { identity: withoutEntity(fallbackName), inCatalog: false };
  }
  throw new NotFoundError('User not found');
}

/** The two resolvers that all auth providers of Backstage have, with the logic of the backend. */
const resolvers: Record<
  ResolverName,
  (
    account: Account,
    config: ResolverConfig,
    users: UserEntity[],
  ) => ReturnType<typeof signInWithCatalogUser>
> = {
  // The address of the account is the address in the profile of a user entity.
  emailMatchingUserEntityProfileEmail(account, config, users) {
    return signInWithCatalogUser(
      users,
      (user) => user.spec.profile?.email === account.email,
      config.dangerouslyAllowSignInWithoutUserInCatalog ? account.email : undefined,
    );
  },
  // The part of the address before the @ is the name of a user entity.
  emailLocalPartMatchingUserEntityName(account, config, users) {
    const [localPart] = account.email.split('@');
    const domain = account.email.slice(localPart.length + 1);
    if (config.allowedDomains && !config.allowedDomains.includes(domain)) {
      throw new Error('Sign-in user email is not from an allowed domain');
    }
    return signInWithCatalogUser(
      users,
      (user) =>
        user.metadata.name === localPart && (user.metadata.namespace ?? 'default') === 'default',
      config.dangerouslyAllowSignInWithoutUserInCatalog ? localPart : undefined,
    );
  },
};

/**
 * The part of a sign-in that the auth backend does after the provider said who the person
 * is: the resolvers of the config look for a user in the catalog, one after the other. The
 * first one that finds a user decides.
 */
export function signIn(account: Account, config: ResolverConfig[], entities: Entity[]): Session {
  const users = entities.filter(isUser);
  for (const entry of config) {
    try {
      const { identity, inCatalog } = resolvers[entry.resolver](account, entry, users);
      return {
        profile: { displayName: account.name, email: account.email },
        identity,
        resolver: entry.resolver,
        inCatalog,
      };
    } catch (error) {
      // Not found: the next resolver gets its chance. Everything else ends the sign-in.
      if (!(error instanceof NotFoundError)) throw error;
    }
  }
  throw new Error(NOT_RESOLVED);
}
