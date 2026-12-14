import {
  createFrontendPlugin,
  createRouteRef,
  PageBlueprint,
  useApi,
} from '@backstage/frontend-plugin-api';
import { formDecoratorsApiRef } from '@backstage/plugin-scaffolder/alpha';
import { Box, Flex, Text } from '@backstage/ui';
import { RiMagicLine } from '@remixicon/react';
import { useEffect, useState, type CSSProperties } from 'react';
import { describeFormDecorator, type FormDecoratorInfo } from './describeFormDecorator';

const cellStyle: CSSProperties = {
  padding: '6px 16px 6px 0',
  textAlign: 'left',
  borderBottom: '1px solid var(--bui-border-1)',
};

const columns = ['ID', 'Input', 'Utility APIs'];

function FormDecoratorListPage() {
  // The API of the scaffolder plugin. The form of a template asks the same one.
  const formDecoratorsApi = useApi(formDecoratorsApiRef);
  const [decorators, setDecorators] = useState<FormDecoratorInfo[]>();

  useEffect(() => {
    formDecoratorsApi
      .getFormDecorators()
      .then((installed) => setDecorators(installed.map(describeFormDecorator)));
  }, [formDecoratorsApi]);

  if (!decorators) return null;
  return (
    <Box p="4">
      <Flex direction="column" gap="3">
        <Text as="p" role="status">
          The API returns {decorators.length} form{' '}
          {decorators.length === 1 ? 'decorator' : 'decorators'}.
        </Text>
        {decorators.length > 0 && (
          <table aria-label="Form decorators" style={{ borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                {columns.map((column) => (
                  <th key={column} scope="col" style={cellStyle}>
                    <Text weight="bold">{column}</Text>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {decorators.map((decorator) => (
                <tr key={decorator.id}>
                  <th scope="row" style={cellStyle}>
                    <Text>
                      <code>{decorator.id}</code>
                    </Text>
                  </th>
                  <td style={cellStyle}>
                    <Text>{decorator.input.join(', ') || '–'}</Text>
                  </td>
                  <td style={cellStyle}>
                    <Text>{decorator.apis.join(', ') || '–'}</Text>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Flex>
    </Box>
  );
}

const formDecoratorListPage = PageBlueprint.make({
  params: {
    path: '/',
    title: 'Form decorators',
    icon: <RiMagicLine />,
    routeRef: createRouteRef(),
    loader: async () => <FormDecoratorListPage />,
  },
});

export const formDecoratorListPlugin = createFrontendPlugin({
  pluginId: 'form-decorator-list',
  extensions: [formDecoratorListPage],
});
