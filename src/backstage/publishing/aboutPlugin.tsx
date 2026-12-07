import {
  coreApis,
  createFrontendPlugin,
  createRouteRef,
  PageBlueprint,
  useApi,
  type FrontendPluginInfo,
} from '@backstage/frontend-plugin-api';
import { Box, Text } from '@backstage/ui';
import { RiInformationLine } from '@remixicon/react';
import { useEffect, useState, type CSSProperties } from 'react';

interface PluginRow {
  pluginId: string;
  info: FrontendPluginInfo;
}

const cellStyle: CSSProperties = {
  padding: '8px 16px 8px 0',
  textAlign: 'left',
  verticalAlign: 'top',
  borderBottom: '1px solid var(--bui-border-1)',
};

/** Lists every plugin of the app with what the app knows about its package. */
function PluginsPage() {
  const appTreeApi = useApi(coreApis.appTree);
  const [rows, setRows] = useState<PluginRow[]>();

  useEffect(() => {
    // Every extension of the app knows its plugin, and every plugin has `info()`.
    const plugins = new Map(
      [...appTreeApi.getTree().tree.nodes.values()].map((node) => [
        node.spec.plugin.pluginId,
        node.spec.plugin,
      ]),
    );
    let current = true;
    Promise.all(
      [...plugins].map(async ([pluginId, plugin]) => ({ pluginId, info: await plugin.info() })),
    ).then((loaded) => {
      if (current) {
        setRows(loaded.sort((a, b) => a.pluginId.localeCompare(b.pluginId)));
      }
    });
    return () => {
      current = false;
    };
  }, [appTreeApi]);

  if (!rows) {
    return null;
  }
  return (
    <Box p="4">
      <table aria-label="Plugins" style={{ borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            {['Plugin', 'Package', 'Version', 'Description', 'Owner', 'Links'].map((title) => (
              <th key={title} scope="col" style={cellStyle}>
                <Text weight="bold">{title}</Text>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(({ pluginId, info }) => (
            <tr key={pluginId}>
              <th scope="row" style={cellStyle}>
                <Text weight="bold">{pluginId}</Text>
              </th>
              <td style={cellStyle}>
                <Text>{info.packageName ?? 'Not known'}</Text>
              </td>
              <td style={cellStyle}>
                <Text>{info.version ?? ''}</Text>
              </td>
              <td style={cellStyle}>
                <Text>{info.description ?? ''}</Text>
              </td>
              <td style={cellStyle}>
                <Text>{info.ownerEntityRefs?.join(', ') ?? ''}</Text>
              </td>
              <td style={cellStyle}>
                <Text>{info.links?.map((link) => link.title).join(', ') ?? ''}</Text>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Box>
  );
}

/** A plugin of the app itself. The app installs it in its code, not by discovery. */
export const aboutPlugin = createFrontendPlugin({
  pluginId: 'about',
  title: 'Plugins',
  icon: <RiInformationLine />,
  extensions: [
    PageBlueprint.make({
      params: {
        path: '/plugins',
        title: 'Plugins',
        routeRef: createRouteRef(),
        loader: async () => <PluginsPage />,
      },
    }),
  ],
});
