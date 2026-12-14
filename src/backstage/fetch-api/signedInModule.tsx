import { createFrontendModule, type IdentityApi } from '@backstage/frontend-plugin-api';
import { SignInPageBlueprint, type SignInPageProps } from '@backstage/plugin-app-react';
import { useEffect } from 'react';

/** The identity of a user with a token, as the auth backend gives one after a sign-in. */
export const adaIdentity: IdentityApi = {
  getProfileInfo: async () => ({ displayName: 'Ada' }),
  getBackstageIdentity: async () => ({
    type: 'user',
    userEntityRef: 'user:default/ada',
    ownershipEntityRefs: ['user:default/ada'],
  }),
  getCredentials: async () => ({ token: 'token-of-ada' }),
  signOut: async () => {},
};

/** A sign-in page without a question: it signs Ada in as soon as the app shows it. */
function AdaSignInPage({ onSignInSuccess }: SignInPageProps) {
  useEffect(() => onSignInSuccess(adaIdentity), [onSignInSuccess]);
  return null;
}

export const signedInModule = createFrontendModule({
  pluginId: 'app',
  extensions: [SignInPageBlueprint.make({ params: { loader: async () => AdaSignInPage } })],
});
