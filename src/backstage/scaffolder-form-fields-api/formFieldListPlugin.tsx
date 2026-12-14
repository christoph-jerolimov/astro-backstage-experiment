import {
  createFrontendPlugin,
  createRouteRef,
  PageBlueprint,
  useApi,
} from '@backstage/frontend-plugin-api';
import { formFieldsApiRef } from '@backstage/plugin-scaffolder-react/alpha';
import { Box, Flex, Text } from '@backstage/ui';
import { RiInputField } from '@remixicon/react';
import { useEffect, useState, type CSSProperties } from 'react';
import { describeFormField, type FormFieldInfo } from './describeFormField';

const cellStyle: CSSProperties = {
  padding: '6px 16px 6px 0',
  textAlign: 'left',
  borderBottom: '1px solid var(--bui-border-1)',
};

const columns = ['Name', 'Value', 'Options', 'Validation'];

function FormFieldListPage() {
  // The API of the scaffolder plugin. The pages of the scaffolder use the same one.
  const formFieldsApi = useApi(formFieldsApiRef);
  const [fields, setFields] = useState<FormFieldInfo[]>();

  useEffect(() => {
    // Every call runs the loaders of all form field extensions.
    formFieldsApi.loadFormFields().then((loaded) => setFields(loaded.map(describeFormField)));
  }, [formFieldsApi]);

  if (!fields) return null;
  return (
    <Box p="4">
      <Flex direction="column" gap="3">
        <Text as="p" role="status">
          The API returns {fields.length} form fields.
        </Text>
        <table aria-label="Form fields" style={{ borderCollapse: 'collapse' }}>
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
            {fields.map((field) => (
              <tr key={field.name}>
                <th scope="row" style={cellStyle}>
                  <Text>
                    <code>{field.name}</code>
                  </Text>
                </th>
                <td style={cellStyle}>
                  <Text>{field.valueType ?? '–'}</Text>
                </td>
                <td style={cellStyle}>
                  <Text>{field.options.join(', ') || '–'}</Text>
                </td>
                <td style={cellStyle}>
                  <Text>{field.hasValidation ? 'yes' : 'no'}</Text>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Flex>
    </Box>
  );
}

const formFieldListPage = PageBlueprint.make({
  params: {
    path: '/',
    title: 'Form fields',
    icon: <RiInputField />,
    routeRef: createRouteRef(),
    loader: async () => <FormFieldListPage />,
  },
});

export const formFieldListPlugin = createFrontendPlugin({
  pluginId: 'form-field-list',
  extensions: [formFieldListPage],
});
