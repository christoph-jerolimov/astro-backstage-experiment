import { coreApis, useApi, type PendingOAuthRequest } from '@backstage/frontend-plugin-api';
import { Button, Flex, Text } from '@backstage/ui';
import { useEffect, useState } from 'react';

/**
 * Shows the pending login requests of all auth providers. It takes the place of the dialog
 * that the `app` plugin has for them.
 */
export function LoginRequests() {
  const oauthRequestApi = useApi(coreApis.internal.oauthRequest);
  const [requests, setRequests] = useState<PendingOAuthRequest[]>([]);

  useEffect(() => {
    // Every value is the complete list, with at most one request for every provider.
    const subscription = oauthRequestApi.authRequest$().subscribe(setRequests);
    return () => subscription.unsubscribe();
  }, [oauthRequestApi]);

  return (
    <Flex
      direction="column"
      gap="2"
      px="4"
      py="2"
      style={{ borderBottom: '1px solid var(--bui-border-1)' }}
      role="region"
      aria-label="Login requests"
    >
      {requests.length === 0 && (
        <Text as="p" color="secondary">
          No provider waits for a login.
        </Text>
      )}
      {requests.map((request) => (
        <Flex
          key={request.provider.id}
          align="center"
          gap="2"
          role="group"
          aria-label={request.provider.title}
        >
          <Text as="p">{request.provider.title} asks you to log in.</Text>
          {/* Calls `onAuthRequest` of the provider, a real one opens its popup now. */}
          <Button size="small" variant="primary" onPress={() => request.trigger()}>
            Log in
          </Button>
          <Button size="small" variant="secondary" onPress={() => request.reject()}>
            Reject
          </Button>
        </Flex>
      ))}
    </Flex>
  );
}
