import {
  createFrontendPlugin,
  createRouteRef,
  PageBlueprint,
  useApi,
} from '@backstage/frontend-plugin-api';
import { signalApiRef, useSignal } from '@backstage/plugin-signals-react';
import type { JsonObject } from '@backstage/types';
import { Box, Button, Flex, Select, Text, TextField } from '@backstage/ui';
import { RiBroadcastLine } from '@remixicon/react';
import { useEffect, useState, type FormEvent } from 'react';
import { signalPublisherApiRef } from './memorySignalsModule';
import { parseMessage } from './parseMessage';

const channels = ['builds', 'deploys'];
const channelOptions = channels.map((value) => ({ value, label: value }));

/** Shows the last signal of a channel, with the hook. */
function LastSignal() {
  // The hook subscribes when the component is added to the page, and unsubscribes when it
  // is removed. It returns the last message only.
  const { lastSignal, isSignalsAvailable } = useSignal('builds');

  return (
    <Flex direction="column" gap="2">
      <Text as="h2" variant="body-large" weight="bold">
        useSignal('builds')
      </Text>
      <Text as="p" role="status" aria-label="Last signal">
        {!isSignalsAvailable && 'The app has no signal API.'}
        {isSignalsAvailable && !lastSignal && 'No signal yet.'}
        {lastSignal && <code>{JSON.stringify(lastSignal)}</code>}
      </Text>
    </Flex>
  );
}

/** Keeps every signal of a channel, with the API. */
function AllSignals() {
  const signalApi = useApi(signalApiRef);
  const [channel, setChannel] = useState('builds');
  const [listening, setListening] = useState(true);
  const [messages, setMessages] = useState<string[]>([]);

  useEffect(() => {
    if (!listening) return undefined;
    // The callback runs once for every message, also for three in a row.
    const subscription = signalApi.subscribe(channel, (message: JsonObject) =>
      setMessages((earlier) => [...earlier, `${channel}: ${JSON.stringify(message)}`]),
    );
    // Without this, the API keeps the callback of a component that is gone.
    return () => subscription.unsubscribe();
  }, [signalApi, channel, listening]);

  return (
    <Flex direction="column" gap="2">
      <Text as="h2" variant="body-large" weight="bold">
        signalApi.subscribe
      </Text>
      <Flex gap="3" align="end">
        <Select
          label="Listen on"
          size="small"
          options={channelOptions}
          value={channel}
          onChange={(value) => setChannel(String(value))}
        />
        <Button size="small" variant="secondary" onPress={() => setListening(!listening)}>
          {listening ? 'Unsubscribe' : 'Subscribe'}
        </Button>
      </Flex>
      {messages.length === 0 && <Text as="p">No signal yet.</Text>}
      <Flex direction="column" gap="1" role="list" aria-label="All signals">
        {messages.map((message, index) => (
          <Text key={index} as="p" role="listitem">
            <code>{message}</code>
          </Text>
        ))}
      </Flex>
    </Flex>
  );
}

/** Plays the backend: sends a message to a channel. */
function PublishForm() {
  const publisher = useApi(signalPublisherApiRef);
  const [channel, setChannel] = useState('builds');
  const [text, setText] = useState('{"component":"shop-api","status":"passed"}');
  const [result, setResult] = useState<{ heard?: number; channel?: string; error?: string }>();

  const publish = (times: number) => {
    const parsed = parseMessage(text);
    if ('error' in parsed) {
      setResult({ error: parsed.error });
      return;
    }
    let heard = 0;
    for (let number = 1; number <= times; number++) {
      // In a row, without a render of the page between the messages.
      heard = publisher.publish(
        channel,
        times > 1 ? { ...parsed.message, number } : parsed.message,
      );
    }
    setResult({ heard, channel });
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    publish(1);
  };

  return (
    <form onSubmit={submit}>
      <Flex direction="column" gap="3">
        <Text as="h2" variant="body-large" weight="bold">
          The backend publishes
        </Text>
        <Flex gap="3" align="end">
          <Select
            label="Channel"
            size="small"
            options={channelOptions}
            value={channel}
            onChange={(value) => setChannel(String(value))}
          />
          <TextField label="Message" size="small" value={text} onChange={setText} />
        </Flex>
        <Flex gap="3">
          <Button type="submit" size="small" variant="primary">
            Publish
          </Button>
          <Button size="small" variant="secondary" onPress={() => publish(3)}>
            Publish three
          </Button>
        </Flex>
        {result?.heard !== undefined && (
          <Text as="p" role="status" aria-label="Published">
            {result.heard === 0
              ? `Nobody listens on ${result.channel}. The message is gone.`
              : `Subscribers on ${result.channel} that got the message: ${result.heard}.`}
          </Text>
        )}
        {result?.error && (
          <Text as="p" color="danger" role="alert">
            {result.error}
          </Text>
        )}
      </Flex>
    </form>
  );
}

function ChannelsPage() {
  return (
    <Box p="4">
      <Flex direction="column" gap="5">
        <PublishForm />
        <LastSignal />
        <AllSignals />
      </Flex>
    </Box>
  );
}

const channelsPage = PageBlueprint.make({
  params: {
    path: '/',
    title: 'Channels',
    icon: <RiBroadcastLine />,
    routeRef: createRouteRef(),
    loader: async () => <ChannelsPage />,
  },
});

export const channelsPlugin = createFrontendPlugin({
  pluginId: 'channels',
  extensions: [channelsPage],
});
