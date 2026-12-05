import {
  AppRootElementBlueprint,
  coreApis,
  createFrontendModule,
  createFrontendPlugin,
  useApi,
} from '@backstage/frontend-plugin-api';
import { AppRootWrapperBlueprint } from '@backstage/plugin-app-react';
import { Flex, Text } from '@backstage/ui';
import { useEffect, useState, type ReactNode } from 'react';

/** An element of `app/root`: rendered next to the sign-in page and next to the layout. */
function SupportNote() {
  return (
    <Flex px="4" py="1" justify="end" role="note" aria-label="Support">
      <Text as="span" variant="body-small" color="secondary">
        Questions? Ask in #portal-support
      </Text>
    </Flex>
  );
}

/** A wrapper of `app/root`: rendered around the layout, so only for a user who signed in. */
function Session({ children }: { children: ReactNode }) {
  const identityApi = useApi(coreApis.identity);
  const [name, setName] = useState<string>();
  useEffect(() => {
    identityApi.getProfileInfo().then((profile) => setName(profile.displayName));
  }, [identityApi]);
  return (
    <>
      <Flex px="4" py="1" bg="neutral" role="status" aria-label="Session">
        <Text as="span" variant="body-small">
          Signed in as {name ?? '…'}
        </Text>
      </Flex>
      {children}
    </>
  );
}

/** The `elements` input takes extensions of every plugin. */
export const supportPlugin = createFrontendPlugin({
  pluginId: 'support',
  extensions: [
    AppRootElementBlueprint.make({
      name: 'note',
      params: { element: <SupportNote /> },
    }),
  ],
});

/** The `wrappers` input only takes extensions of the `app` plugin. */
export const sessionModule = createFrontendModule({
  pluginId: 'app',
  extensions: [
    AppRootWrapperBlueprint.make({
      name: 'session',
      params: { component: Session },
    }),
  ],
});
