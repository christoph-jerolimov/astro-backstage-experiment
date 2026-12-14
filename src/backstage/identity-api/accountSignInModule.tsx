import { createFrontendModule } from '@backstage/frontend-plugin-api';
import { SignInPageBlueprint, type SignInPageProps } from '@backstage/plugin-app-react';
import { Box, Button, Flex, Text } from '@backstage/ui';
import { accounts, createIdentity } from './accounts';

/**
 * A sign-in page is where the identity API of an app comes from. The app shows the page
 * first, and the page calls `onSignInSuccess` with an identity API. From then on the
 * identity API of the app passes every call on to that object.
 */
export function accountSignInModule(options: { onSignOut: () => void }) {
  function AccountSignInPage({ onSignInSuccess }: SignInPageProps) {
    return (
      <Box p="4" style={{ minHeight: '20rem' }}>
        <Flex direction="column" gap="4" align="start">
          <Text as="h1" variant="title-small">
            Who are you?
          </Text>
          <Flex gap="2" role="group" aria-label="Accounts">
            {accounts.map((account) => (
              <Button
                key={account.userEntityRef}
                variant="secondary"
                onPress={() => onSignInSuccess(createIdentity(account, options.onSignOut))}
              >
                {account.name}
              </Button>
            ))}
          </Flex>
        </Flex>
      </Box>
    );
  }

  return createFrontendModule({
    pluginId: 'app',
    extensions: [SignInPageBlueprint.make({ params: { loader: async () => AccountSignInPage } })],
  });
}
