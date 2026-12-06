import {
  createFrontendModule,
  type BackstageUserIdentity,
  type IdentityApi,
  type ProfileInfo,
} from '@backstage/frontend-plugin-api';
import { SignInPageBlueprint, type SignInPageProps } from '@backstage/plugin-app-react';
import { Box, Button, Flex, Text } from '@backstage/ui';
import { useEffect } from 'react';

const avatar = [
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">',
  '<rect width="96" height="96" fill="#4f46e5"/>',
  '<text x="48" y="62" font-family="sans-serif" font-size="44" fill="#fff" text-anchor="middle">G</text>',
  '</svg>',
].join('');

/** What the login of the company says about the person. */
export const profile: ProfileInfo = {
  displayName: 'Grace',
  email: 'grace@example.com',
  picture: `data:image/svg+xml,${encodeURIComponent(avatar)}`,
};

/** Who the person is for Backstage: a user of the catalog, and what this user owns as. */
export const identity: BackstageUserIdentity = {
  type: 'user',
  userEntityRef: 'user:default/grace',
  ownershipEntityRefs: ['user:default/grace', 'group:default/team-backend'],
};

/** The identity API of the app after the sign-in. */
export function identityApi(onSignOut: () => void): IdentityApi {
  return {
    getProfileInfo: async () => profile,
    getBackstageIdentity: async () => identity,
    getCredentials: async () => ({}),
    // A real app loads its start page after a sign-out, and with that the sign-in page. This
    // app must not load another page of the blog. Its sign-out never ends, and the app is
    // started again in its place.
    signOut: () => {
      onSignOut();
      return new Promise<void>(() => {});
    },
  };
}

export interface SettingsSignInOptions {
  /** After a sign-out the page waits for a click. Before, the person is signed in at once. */
  signedOut: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
}

/**
 * The sign-in page of this portal. A company portal often knows the person from the login
 * of the company, and shows no page. After a sign-out the page is there.
 */
export function settingsSignInModule({ signedOut, onSignIn, onSignOut }: SettingsSignInOptions) {
  function SettingsSignInPage({ onSignInSuccess }: SignInPageProps) {
    useEffect(() => {
      if (!signedOut) onSignInSuccess(identityApi(onSignOut));
    }, [onSignInSuccess]);

    if (!signedOut) return null;
    return (
      <Box p="4" style={{ minHeight: '20rem' }}>
        <Flex direction="column" gap="4" align="start">
          <Text as="h1" variant="title-small">
            You are signed out
          </Text>
          <Text>The portal does not know who you are, and shows nothing.</Text>
          <Button variant="primary" onPress={onSignIn}>
            Sign in as Grace
          </Button>
        </Flex>
      </Box>
    );
  }

  return createFrontendModule({
    pluginId: 'app',
    extensions: [SignInPageBlueprint.make({ params: { loader: async () => SettingsSignInPage } })],
  });
}
