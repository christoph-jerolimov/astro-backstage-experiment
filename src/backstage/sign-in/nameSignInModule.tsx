import { createFrontendModule, type IdentityApi } from '@backstage/frontend-plugin-api';
import { SignInPageBlueprint, type SignInPageProps } from '@backstage/plugin-app-react';
import { Box, Button, Flex, Text, TextField } from '@backstage/ui';
import { useState, type FormEvent } from 'react';

/** The identity of the user, the app provides it to all plugins as the identity API. */
export function createNameIdentity(name: string): IdentityApi {
  const displayName = name.trim() || 'Guest';
  const userEntityRef = `user:default/${displayName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
  return {
    getProfileInfo: async () => ({ displayName }),
    getBackstageIdentity: async () => ({
      type: 'user',
      userEntityRef,
      ownershipEntityRefs: [userEntityRef],
    }),
    // A real sign-in page gets a token from the auth backend here.
    getCredentials: async () => ({}),
    signOut: async () => {},
  };
}

/**
 * The app renders the sign-in page in place of its layout, until the page reports a
 * successful sign-in.
 */
function NameSignInPage({ onSignInSuccess }: SignInPageProps) {
  const [name, setName] = useState('');

  const signIn = (event: FormEvent) => {
    event.preventDefault();
    onSignInSuccess(createNameIdentity(name));
  };

  return (
    <Box p="4" style={{ minHeight: '20rem' }}>
      <form onSubmit={signIn}>
        <Flex direction="column" gap="4" align="start">
          <Text as="h1" variant="title-small">
            Who are you?
          </Text>
          <TextField label="Your name" value={name} onChange={setName} />
          <Button type="submit" variant="primary">
            Sign in
          </Button>
        </Flex>
      </form>
    </Box>
  );
}

/** Has the same ID as the sign-in page of the `app` plugin, `sign-in-page:app`, and replaces it. */
const nameSignInPage = SignInPageBlueprint.make({
  params: {
    loader: async () => NameSignInPage,
  },
});

/** The sign-in page can only be replaced in the `app` plugin, with a module. */
export const nameSignInModule = createFrontendModule({
  pluginId: 'app',
  extensions: [nameSignInPage],
});
