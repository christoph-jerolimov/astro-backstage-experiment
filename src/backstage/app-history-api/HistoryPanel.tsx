import { coreApis, useApi } from '@backstage/frontend-plugin-api';
import { Button, Flex, Text, TextField } from '@backstage/ui';
import { RiArrowLeftLine, RiArrowRightLine } from '@remixicon/react';
import { useState, useSyncExternalStore } from 'react';
import { navigationLogApiRef } from './navigationLogApi';

/** Shows the snapshot of the app history, and navigates with the API. */
export function HistoryPanel() {
  const appHistoryApi = useApi(coreApis.appHistory);
  // `subscribe` and `getSnapshot` have the shape that this hook of React asks for. The
  // snapshot is the same object until the next navigation.
  const snapshot = useSyncExternalStore(appHistoryApi.subscribe, appHistoryApi.getSnapshot);
  const { location, action, entry, length } = snapshot;

  const [target, setTarget] = useState('/rooms?floor=2');
  const [error, setError] = useState<string>();

  /** Runs a call of the API, and shows what it throws for a target that it rejects. */
  const run = (call: () => void) => {
    try {
      call();
      setError(undefined);
    } catch (thrown) {
      setError(String(thrown));
    }
  };

  const rows = [
    ['location.pathname', location.pathname],
    ['location.search', location.search],
    ['location.hash', location.hash],
    ['location.state', JSON.stringify(location.state)],
    ['action', action],
    ['entry', entry && `key ${entry.key}, index ${entry.index}`],
    ['length', length],
  ];

  return (
    <Flex direction="column" gap="4">
      <Flex gap="2" align="end" style={{ flexWrap: 'wrap' }}>
        <TextField label="Target" size="small" value={target} onChange={setTarget} />
        <Button
          size="small"
          variant="primary"
          // A new entry after the current one. The state travels with the entry.
          onPress={() => run(() => appHistoryApi.navigate(target, { state: { from: 'Push' } }))}
        >
          Push
        </Button>
        <Button
          size="small"
          variant="secondary"
          // The current entry gets another location, the history keeps its length.
          onPress={() => run(() => appHistoryApi.navigate(target, { replace: true }))}
        >
          Replace
        </Button>
        <Button
          size="small"
          variant="secondary"
          iconStart={<RiArrowLeftLine />}
          // A number moves along the entries that exist.
          onPress={() => run(() => appHistoryApi.navigate(-1))}
        >
          Back
        </Button>
        <Button
          size="small"
          variant="secondary"
          iconEnd={<RiArrowRightLine />}
          onPress={() => run(() => appHistoryApi.navigate(1))}
        >
          Forward
        </Button>
      </Flex>
      {error && (
        <Text as="p" color="danger" role="alert">
          {error}
        </Text>
      )}
      <Flex gap="6" align="start" style={{ flexWrap: 'wrap' }}>
        <table aria-label="Snapshot">
          <tbody>
            {rows.map(([name, value]) => (
              <tr key={name}>
                <th scope="row" style={{ textAlign: 'left', paddingRight: '1rem' }}>
                  <Text color="secondary">{name}</Text>
                </th>
                <td>
                  <Text>
                    <code>{value ?? 'undefined'}</code>
                  </Text>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <NavigationLog />
      </Flex>
    </Flex>
  );
}

function NavigationLog() {
  const navigationLogApi = useApi(navigationLogApiRef);
  const lines = useSyncExternalStore(navigationLogApi.subscribe, navigationLogApi.getLines);
  return (
    <Flex direction="column" gap="1">
      <Text color="secondary">Navigations</Text>
      <Flex direction="column" gap="1" role="list" aria-label="Navigations">
        {lines.map((line, index) => (
          <Text key={index} role="listitem">
            <code>{line}</code>
          </Text>
        ))}
      </Flex>
    </Flex>
  );
}
