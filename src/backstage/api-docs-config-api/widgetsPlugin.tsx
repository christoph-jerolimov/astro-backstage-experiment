import type { ApiEntity } from '@backstage/catalog-model';
import {
  createFrontendPlugin,
  createRouteRef,
  PageBlueprint,
  useApi,
} from '@backstage/frontend-plugin-api';
import { apiDocsConfigRef } from '@backstage/plugin-api-docs';
import { catalogApiRef } from '@backstage/plugin-catalog-react';
import { Box, Button, Flex, Text } from '@backstage/ui';
import { RiPlugLine } from '@remixicon/react';
import { useEffect, useState, type CSSProperties } from 'react';

const cellStyle: CSSProperties = {
  padding: '6px 24px 6px 0',
  textAlign: 'left',
  borderBottom: '1px solid var(--bui-border-1)',
};

/** Asks the config API of the API docs plugin for the widget of every API of the catalog. */
function WidgetsPage() {
  const catalogApi = useApi(catalogApiRef);
  const apiDocsConfig = useApi(apiDocsConfigRef);
  const [apis, setApis] = useState<ApiEntity[]>();
  const [shown, setShown] = useState<ApiEntity>();

  useEffect(() => {
    let current = true;
    catalogApi.getEntities({ filter: { kind: 'API' } }).then(({ items }) => {
      if (current) {
        setApis(items as ApiEntity[]);
      }
    });
    return () => {
      current = false;
    };
  }, [catalogApi]);

  if (!apis) {
    return null;
  }
  // The API answers `undefined` for a type without a widget.
  const shownWidget = shown && apiDocsConfig.getApiDefinitionWidget(shown);
  return (
    <Box p="4">
      <Flex direction="column" gap="4">
        <table aria-label="Widgets of the APIs" style={{ borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              {['API', 'spec.type', 'Title of the widget', 'Raw language', ''].map((title) => (
                <th key={title} scope="col" style={cellStyle}>
                  <Text weight="bold">{title}</Text>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {apis.map((api) => {
              const widget = apiDocsConfig.getApiDefinitionWidget(api);
              const title = api.metadata.title ?? api.metadata.name;
              return (
                <tr key={api.metadata.name}>
                  <th scope="row" style={cellStyle}>
                    <Text>{title}</Text>
                  </th>
                  <td style={cellStyle}>
                    <Text>{api.spec.type}</Text>
                  </td>
                  <td style={cellStyle}>
                    <Text>{widget?.title ?? 'No widget'}</Text>
                  </td>
                  <td style={cellStyle}>
                    <Text>{widget ? (widget.rawLanguage ?? 'Not set') : ''}</Text>
                  </td>
                  <td style={cellStyle}>
                    <Button
                      size="small"
                      variant="secondary"
                      aria-label={`Show ${title}`}
                      onPress={() => setShown(api)}
                    >
                      Show
                    </Button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {shown && (
          <section aria-label="Definition">
            {shownWidget ? (
              // A widget is a function from the definition to an element.
              shownWidget.component(shown.spec.definition)
            ) : (
              <pre style={{ margin: 0, overflowX: 'auto' }}>{shown.spec.definition}</pre>
            )}
          </section>
        )}
      </Flex>
    </Box>
  );
}

const widgetsPage = PageBlueprint.make({
  params: {
    path: '/',
    title: 'Widgets',
    icon: <RiPlugLine />,
    routeRef: createRouteRef(),
    loader: async () => <WidgetsPage />,
  },
});

export const widgetsPlugin = createFrontendPlugin({
  pluginId: 'widgets',
  extensions: [widgetsPage],
});
