import {
  createFrontendPlugin,
  createRouteRef,
  githubAuthApiRef,
  googleAuthApiRef,
  PageBlueprint,
  SessionState,
  useApi,
  type ApiRef,
  type BackstageIdentityApi,
  type OAuthApi,
  type OpenIdConnectApi,
  type ProfileInfoApi,
  type SessionApi,
} from '@backstage/frontend-plugin-api';
import { Box, Button, Flex, Switch, Text, TextField } from '@backstage/ui';
import { RiGithubLine, RiGoogleLine } from '@remixicon/react';
import { useEffect, useState } from 'react';
import { readClaims } from './fakeJwt';

/** What all auth provider APIs have. Only some have the ID token of OpenID Connect. */
type AuthProviderApi = OAuthApi &
  ProfileInfoApi &
  BackstageIdentityApi &
  SessionApi &
  Partial<OpenIdConnectApi>;

interface Result {
  call: string;
  value?: unknown;
  error?: string;
}

function ProviderPage(props: { apiRef: ApiRef<AuthProviderApi>; scope: string }) {
  const authApi = useApi(props.apiRef);
  const [scope, setScope] = useState(props.scope);
  const [optional, setOptional] = useState(false);
  const [result, setResult] = useState<Result>();

  // The observable has the state of now for a new subscriber, and then every change.
  const [state, setState] = useState<SessionState>();
  useEffect(() => {
    const subscription = authApi.sessionState$().subscribe(setState);
    return () => subscription.unsubscribe();
  }, [authApi]);

  // Without a session, a call waits for the user to log in. It fails when the user rejects.
  const run = async (call: string, request: () => Promise<unknown>) => {
    setResult(undefined);
    try {
      setResult({ call, value: await request() });
    } catch (error) {
      setResult({ call, error: String(error) });
    }
  };
  const options = optional ? '{ optional: true }' : '';

  return (
    <Box p="4">
      <Flex direction="column" gap="4" align="start">
        <Flex gap="3" align="center">
          <Text as="p" role="status" aria-label="Session state">
            sessionState$(): <code>{state}</code>
          </Text>
          <Button
            size="small"
            variant="secondary"
            onPress={() => run('signIn()', () => authApi.signIn())}
          >
            Sign in
          </Button>
          <Button
            size="small"
            variant="secondary"
            onPress={() => run('signOut()', () => authApi.signOut())}
          >
            Sign out
          </Button>
        </Flex>
        <Switch
          label="Optional: don't ask the user to log in"
          isSelected={optional}
          onChange={setOptional}
        />
        <Flex gap="3" align="end">
          <TextField label="Scopes" size="small" value={scope} onChange={setScope} />
          <Button
            size="small"
            variant="primary"
            onPress={() =>
              // A plugin asks for the token every time it needs one, and doesn't keep it.
              run(`getAccessToken('${scope}'${options && `, ${options}`})`, () =>
                authApi.getAccessToken(scope, { optional }),
              )
            }
          >
            Get access token
          </Button>
        </Flex>
        <Flex gap="3">
          <Button
            size="small"
            variant="secondary"
            onPress={() => run(`getProfile(${options})`, () => authApi.getProfile({ optional }))}
          >
            Get profile
          </Button>
          <Button
            size="small"
            variant="secondary"
            onPress={() =>
              run(`getBackstageIdentity(${options})`, () =>
                authApi.getBackstageIdentity({ optional }),
              )
            }
          >
            Get Backstage identity
          </Button>
          {authApi.getIdToken && (
            <Button
              size="small"
              variant="secondary"
              onPress={() =>
                run(`getIdToken(${options})`, async () => {
                  const token = await authApi.getIdToken!({ optional });
                  // The claims are for the post. A plugin passes the token on to a backend.
                  return token && { token, claims: readClaims(token) };
                })
              }
            >
              Get ID token
            </Button>
          )}
        </Flex>
        {result && (
          <Flex direction="column" gap="1" style={{ maxWidth: '100%' }}>
            <Text as="p" weight="bold">
              <code>{result.call}</code>
            </Text>
            {result.error ? (
              <Text as="p" color="danger" role="alert">
                {result.error}
              </Text>
            ) : (
              <pre
                role="status"
                aria-label="Result"
                style={{ margin: 0, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}
              >
                {JSON.stringify(result.value, null, 2) ?? 'undefined'}
              </pre>
            )}
          </Flex>
        )}
      </Flex>
    </Box>
  );
}

const githubPage = PageBlueprint.make({
  name: 'github',
  params: {
    path: '/',
    title: 'GitHub',
    icon: <RiGithubLine />,
    routeRef: createRouteRef(),
    loader: async () => <ProviderPage apiRef={githubAuthApiRef} scope="repo" />,
  },
});

const googlePage = PageBlueprint.make({
  name: 'google',
  params: {
    path: '/google',
    title: 'Google',
    icon: <RiGoogleLine />,
    routeRef: createRouteRef(),
    loader: async () => (
      <ProviderPage
        apiRef={googleAuthApiRef}
        scope="https://www.googleapis.com/auth/calendar.readonly"
      />
    ),
  },
});

export const accountsPlugin = createFrontendPlugin({
  pluginId: 'accounts',
  extensions: [githubPage, googlePage],
});
