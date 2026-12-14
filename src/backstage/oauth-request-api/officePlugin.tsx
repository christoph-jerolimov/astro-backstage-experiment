import {
  ApiBlueprint,
  coreApis,
  createFrontendPlugin,
  createRouteRef,
  PageBlueprint,
  useApi,
  type ApiRef,
} from '@backstage/frontend-plugin-api';
import { Box, Button, Flex, Text } from '@backstage/ui';
import { RiBriefcaseLine, RiCalendarLine, RiMailLine } from '@remixicon/react';
import { useState } from 'react';
import { calendarAuthApiRef, createFakeAuth, mailAuthApiRef, type FakeAuthApi } from './fakeAuth';

/**
 * Asks an auth provider for a token. The component knows nothing about login requests: it
 * waits for the promise.
 */
function TokenButton(props: { label: string; api: ApiRef<FakeAuthApi>; scope: string }) {
  const authApi = useApi(props.api);
  const [result, setResult] = useState('Not asked yet');

  const ask = async () => {
    setResult('Waiting for the login…');
    try {
      setResult(await authApi.getAccessToken([props.scope]));
    } catch (error) {
      // A rejected request has the name `RejectedError`.
      setResult(String(error));
    }
  };

  return (
    <Flex align="center" gap="3">
      <Button size="small" variant="secondary" onPress={ask}>
        {props.label}
      </Button>
      <Text as="p" role="status" aria-label={props.label}>
        {result}
      </Text>
    </Flex>
  );
}

function OfficePage() {
  return (
    <Box p="4">
      <Flex direction="column" gap="3">
        <TokenButton label="Read the events" api={calendarAuthApiRef} scope="events.read" />
        <TokenButton label="Add an event" api={calendarAuthApiRef} scope="events.write" />
        <TokenButton label="Read the mail" api={mailAuthApiRef} scope="mail.read" />
      </Flex>
    </Box>
  );
}

/** Every auth provider gets the OAuth request API in its factory, and creates its requester. */
const calendarAuthApi = ApiBlueprint.make({
  name: 'calendar-auth',
  params: (defineParams) =>
    defineParams({
      api: calendarAuthApiRef,
      deps: { oauthRequestApi: coreApis.internal.oauthRequest },
      factory: ({ oauthRequestApi }) =>
        createFakeAuth(oauthRequestApi, {
          id: 'calendar',
          title: 'Calendar',
          icon: <RiCalendarLine />,
        }),
    }),
});

const mailAuthApi = ApiBlueprint.make({
  name: 'mail-auth',
  params: (defineParams) =>
    defineParams({
      api: mailAuthApiRef,
      deps: { oauthRequestApi: coreApis.internal.oauthRequest },
      factory: ({ oauthRequestApi }) =>
        createFakeAuth(oauthRequestApi, { id: 'mail', title: 'Mail', icon: <RiMailLine /> }),
    }),
});

const officePage = PageBlueprint.make({
  params: {
    path: '/',
    title: 'Office',
    icon: <RiBriefcaseLine />,
    routeRef: createRouteRef(),
    loader: async () => <OfficePage />,
  },
});

export const officePlugin = createFrontendPlugin({
  pluginId: 'office',
  extensions: [calendarAuthApi, mailAuthApi, officePage],
});
