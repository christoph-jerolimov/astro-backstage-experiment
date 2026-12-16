import {
  createFrontendPlugin,
  createRouteRef,
  PageBlueprint,
  useApi,
} from '@backstage/frontend-plugin-api';
import { techdocsApiRef } from '@backstage/plugin-techdocs-react';
import { Box, Button, Flex, Select, Text } from '@backstage/ui';
import { RiInformationLine } from '@remixicon/react';
import { useEffect, useState } from 'react';
import { loadDocsInfo, type DocsInfo } from './loadDocsInfo';

/** Entities of the catalog of the app. Only the first one has documentation. */
const entityRefs = ['component:default/shop-api', 'component:default/invoice-worker'];

function DocsInfoPage() {
  const techdocsApi = useApi(techdocsApiRef);
  const [entityRef, setEntityRef] = useState(entityRefs[0]);
  const [info, setInfo] = useState<DocsInfo>();

  useEffect(() => {
    let current = true;
    loadDocsInfo(techdocsApi, entityRef).then((loaded) => current && setInfo(loaded));
    return () => {
      current = false;
    };
  }, [techdocsApi, entityRef]);

  return (
    <Box p="4">
      <Flex direction="column" gap="4">
        <Select
          label="Entity"
          size="small"
          options={entityRefs.map((value) => ({ value, label: value }))}
          value={entityRef}
          onChange={(value) => setEntityRef(String(value))}
        />
        {info?.site && (
          <Flex direction="column" gap="1" role="group" aria-label="getTechDocsMetadata">
            <Text weight="bold">getTechDocsMetadata</Text>
            <Text as="p">Name of the documentation: {info.site.name}</Text>
            <Text as="p">Description: {info.site.description}</Text>
          </Flex>
        )}
        {info?.entity && (
          <Flex direction="column" gap="1" role="group" aria-label="getEntityMetadata">
            <Text weight="bold">getEntityMetadata</Text>
            <Text as="p">Title of the entity: {info.entity.title}</Text>
            <Text as="p">Owner: {info.entity.owner}</Text>
            <Text as="p">Lifecycle: {info.entity.lifecycle}</Text>
            <Text as="p">Source of the documentation: {info.entity.source}</Text>
          </Flex>
        )}
        {info?.error && (
          <Text as="p" color="danger" role="alert">
            {info.error}
          </Text>
        )}
        <BackendInfo />
      </Flex>
    </Box>
  );
}

/** The two methods without an entity. Their answers change, so the page asks on demand. */
function BackendInfo() {
  const techdocsApi = useApi(techdocsApiRef);
  const [answer, setAnswer] = useState<{ origin: string; expiresAt: string }>();

  const ask = async () => {
    const origin = await techdocsApi.getApiOrigin();
    // The backend answers with a cookie for the browser, and says how long it is valid.
    const { expiresAt } = await techdocsApi.getCookie();
    setAnswer({ origin, expiresAt });
  };

  return (
    <Flex direction="column" gap="2" align="start">
      <Button size="small" variant="secondary" onPress={ask}>
        Ask for a cookie
      </Button>
      {answer && (
        <Text as="p" role="status">
          The backend at {answer.origin} set a cookie that expires at {answer.expiresAt}.
        </Text>
      )}
    </Flex>
  );
}

const docsInfoPage = PageBlueprint.make({
  params: {
    path: '/',
    title: 'Metadata',
    icon: <RiInformationLine />,
    routeRef: createRouteRef(),
    loader: async () => <DocsInfoPage />,
  },
});

export const docsInfoPlugin = createFrontendPlugin({
  pluginId: 'docs-info',
  extensions: [docsInfoPage],
});
