import type { Entity } from '@backstage/catalog-model';
import {
  createFrontendModule,
  type BackstageUserIdentity,
  type IdentityApi,
} from '@backstage/frontend-plugin-api';
import { SignInPageBlueprint, type SignInPageProps } from '@backstage/plugin-app-react';
import { Box, Button, Flex, Text } from '@backstage/ui';
import { useState } from 'react';
import { signIn, type Account, type ResolverConfig, type Session } from './signIn';

/** The accounts at Example ID, the auth provider of these posts. */
export const accounts: Account[] = [
  { name: 'Ada', email: 'ada@example.com' },
  { name: 'Grace', email: 'grace@example.com' },
  // The catalog has Linus with another address.
  { name: 'Linus', email: 'linus@contractor.example' },
  // Not a person of the company. Anybody can make an account with a name at the provider.
  { name: 'A stranger', email: 'grace@elsewhere.example' },
];

/** The identity API of the app, made of what the auth backend answered. */
export function identityOf(session: Session, onSignOut: () => void, token?: string): IdentityApi {
  return {
    getProfileInfo: async () => session.profile,
    getBackstageIdentity: async () => session.identity,
    // A real session has a token here. The app sends it with every request to the backend.
    getCredentials: async () => ({ token }),
    signOut: async () => onSignOut(),
  };
}

export interface ExampleIdOptions {
  /** The entities of the catalog. The resolvers look for the user there. */
  entities: Entity[];
  /** The sign-in resolvers of the provider, as they are in the config of the backend. */
  resolvers: ResolverConfig[];
  /** Signs the token of a session, as the auth backend does. Without it a session has none. */
  tokenFor?: (identity: BackstageUserIdentity) => string;
  onSession: (session: Session) => void;
  onSignOut: () => void;
}

/**
 * A sign-in page with one provider. In a real app the button of a provider opens a window of
 * the provider, and the person signs in there. Here the page lists the accounts, and a click
 * is a sign-in at the provider.
 */
export function exampleIdSignInModule({
  entities,
  resolvers,
  tokenFor,
  onSession,
  onSignOut,
}: ExampleIdOptions) {
  function ExampleIdSignInPage({ onSignInSuccess }: SignInPageProps) {
    const [error, setError] = useState<string>();

    const choose = (account: Account) => {
      try {
        // The provider said who the person is. The auth backend looks for the user.
        const session = signIn(account, resolvers, entities);
        onSession(session);
        onSignInSuccess(identityOf(session, onSignOut, tokenFor?.(session.identity)));
      } catch (problem) {
        setError(`Login failed; caused by Error: ${(problem as Error).message}`);
      }
    };

    return (
      <Box p="4" style={{ minHeight: '20rem' }}>
        <Flex direction="column" gap="4" align="start">
          <Text as="h1" variant="title-small">
            Sign in with Example ID
          </Text>
          <Text as="p" color="secondary">
            Choose an account:
          </Text>
          <Flex direction="column" gap="2" align="start" role="group" aria-label="Accounts">
            {accounts.map((account) => (
              <Button key={account.email} variant="secondary" onPress={() => choose(account)}>
                {account.name}, {account.email}
              </Button>
            ))}
          </Flex>
          {error && (
            <Text as="p" color="danger" role="alert">
              {error}
            </Text>
          )}
        </Flex>
      </Box>
    );
  }

  return createFrontendModule({
    pluginId: 'app',
    extensions: [SignInPageBlueprint.make({ params: { loader: async () => ExampleIdSignInPage } })],
  });
}
