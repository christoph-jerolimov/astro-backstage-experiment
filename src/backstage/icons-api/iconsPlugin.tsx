import {
  coreApis,
  createFrontendPlugin,
  createRouteRef,
  PageBlueprint,
  useApi,
} from '@backstage/frontend-plugin-api';
import { Box, Flex, Text, TextField } from '@backstage/ui';
import { RiImageLine } from '@remixicon/react';
import { useState } from 'react';
import { findIcon, searchIconKeys } from './iconLookup';

/** Looks up the key that the reader enters, and after it the key of a fallback. */
function IconLookup() {
  const iconsApi = useApi(coreApis.icons);
  const [key, setKey] = useState('kind:component');
  const found = findIcon(iconsApi, key, 'help');

  return (
    <Flex direction="column" gap="2">
      <Box style={{ maxWidth: '20rem' }}>
        <TextField label="Key" size="small" value={key} onChange={setKey} />
      </Box>
      <Flex gap="2" align="center" role="status" aria-label="Icon of the key">
        {/* The icon is an element: it goes into the JSX as it is, and has the size of the text. */}
        <span style={{ display: 'inline-flex', fontSize: '1.5rem' }}>{found?.icon}</span>
        <Text>
          {found?.key === key ? (
            <>
              The app has an icon with the key <code>{key}</code>.
            </>
          ) : (
            <>
              No icon has the key <code>{key}</code>. This is the icon of <code>help</code>.
            </>
          )}
        </Text>
      </Flex>
    </Flex>
  );
}

/** Lists the keys of all icons of the app that contain a text. */
function IconSearch() {
  const iconsApi = useApi(coreApis.icons);
  const [text, setText] = useState('kind:');
  const keys = searchIconKeys(iconsApi, text);

  return (
    <Flex direction="column" gap="2">
      <Box style={{ maxWidth: '20rem' }}>
        <TextField label="Keys with the text" size="small" value={text} onChange={setText} />
      </Box>
      <Text as="p" role="status" aria-label="Number of icons">
        {keys.length} of {iconsApi.listIconKeys().length} icons
      </Text>
      <div
        role="list"
        aria-label="Icons"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(11rem, 1fr))',
          gap: 'var(--bui-space-2)',
        }}
      >
        {keys.map((key) => (
          <Flex key={key} gap="2" align="center" role="listitem" style={{ fontSize: '1.5rem' }}>
            {iconsApi.icon(key)}
            <Text variant="body-small">
              <code>{key}</code>
            </Text>
          </Flex>
        ))}
      </div>
    </Flex>
  );
}

function IconsPage() {
  return (
    <Box p="4">
      <Flex direction="column" gap="5">
        <IconLookup />
        <IconSearch />
      </Flex>
    </Box>
  );
}

const iconsPage = PageBlueprint.make({
  params: {
    path: '/',
    title: 'Icons',
    icon: <RiImageLine />,
    routeRef: createRouteRef(),
    loader: async () => <IconsPage />,
  },
});

export const iconsPlugin = createFrontendPlugin({
  pluginId: 'icons',
  extensions: [iconsPage],
});
