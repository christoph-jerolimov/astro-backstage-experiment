import {
  coreApis,
  createFrontendPlugin,
  createRouteRef,
  PageBlueprint,
  useApi,
} from '@backstage/frontend-plugin-api';
import { Box, Button, Flex, Select, Text, TextField } from '@backstage/ui';
import { RiNodeTree } from '@remixicon/react';
import { useState, type FormEvent } from 'react';
import { pluginNodes, summarizeTree } from './treeFacts';

const mono = { fontFamily: 'var(--bui-font-monospace)' };

function TreePage() {
  // The tree is built before the first extension renders, a component can read it at once.
  const { tree } = useApi(coreApis.appTree).getTree();
  const summary = summarizeTree(tree);
  const [pluginId, setPluginId] = useState('notes');

  return (
    <Box p="4">
      <Flex direction="column" gap="4">
        <Text as="p" role="status">
          The app has {summary.total} extensions of {summary.plugins.length} plugins.{' '}
          {summary.active} are active, {summary.disabled} are disabled. Without a parent:{' '}
          {summary.orphans.join(', ') || 'none'}.
        </Text>
        <Select
          label="Plugin"
          size="small"
          options={summary.plugins.map((value) => ({ value, label: value }))}
          value={pluginId}
          onChange={(value) => setPluginId(String(value))}
        />
        <Flex direction="column" gap="2" role="list" aria-label="Extensions">
          {pluginNodes(tree, pluginId).map((node) => (
            <Flex key={node.id} direction="column" gap="0" role="listitem">
              <Text as="p" weight="bold" style={mono}>
                {node.id}
              </Text>
              <Text as="p" variant="body-small" color="secondary">
                {node.state}, attached to {node.attachTo}
                {node.children > 0 && `, ${node.children} attached to it`}
                {node.outputs.length > 0 && `, puts out ${node.outputs.join(', ')}`}
              </Text>
            </Flex>
          ))}
        </Flex>
        <RoutePathForm />
      </Flex>
    </Box>
  );
}

/** Asks the app tree API for the extensions that render a path. */
function RoutePathForm() {
  const appTreeApi = useApi(coreApis.appTree);
  const [path, setPath] = useState('/notes/archive');
  const [ids, setIds] = useState<string[]>();

  const find = (event: FormEvent) => {
    event.preventDefault();
    // The nodes come in the order of the routes: the page first, then its sub-page.
    setIds(appTreeApi.getNodesByRoutePath(path).nodes.map((node) => node.spec.id));
  };

  return (
    <form onSubmit={find}>
      <Flex direction="column" gap="3">
        <Flex gap="3" align="end">
          <TextField label="Path" size="small" value={path} onChange={setPath} />
          <Button type="submit" size="small" variant="primary">
            Find the extensions
          </Button>
        </Flex>
        {ids && (
          <Text as="p" role="status" aria-label="Extensions of the path" style={mono}>
            {ids.join(' → ') || 'No extension has this path.'}
          </Text>
        )}
      </Flex>
    </form>
  );
}

export const inspectorPlugin = createFrontendPlugin({
  pluginId: 'inspector',
  extensions: [
    PageBlueprint.make({
      params: {
        path: '/',
        title: 'Tree',
        icon: <RiNodeTree />,
        routeRef: createRouteRef(),
        loader: async () => <TreePage />,
      },
    }),
  ],
});
