import { createFrontendModule } from '@backstage/frontend-plugin-api';
import { makeFieldSchema } from '@backstage/plugin-scaffolder-react';
import { createFormField, FormFieldBlueprint } from '@backstage/plugin-scaffolder-react/alpha';
import { TextField } from '@backstage/ui';

// The type of the value of the field, and the options that a template can set.
const serviceNameSchema = makeFieldSchema({
  output: (z) => z.string(),
  uiOptions: (z) => z.object({ prefix: z.string().optional() }),
});

function ServiceName(props: typeof serviceNameSchema.TProps) {
  const { formData, onChange, required, schema, uiSchema } = props;
  const prefix = uiSchema['ui:options']?.prefix ?? '';
  return (
    <TextField
      label={schema.title}
      description={`${schema.description}: example/${formData || `${prefix}…`}`}
      value={formData ?? ''}
      onChange={onChange}
      isRequired={required}
    />
  );
}

const serviceNameField = createFormField({
  // Templates refer to the field by this name.
  name: 'ServiceName',
  component: ServiceName,
  schema: serviceNameSchema,
  // Called when the user leaves the step of the form.
  validation: (value, validation, { uiSchema }) => {
    const prefix = uiSchema?.['ui:options']?.prefix ?? '';
    if (!/^[a-z][a-z0-9-]*$/.test(value)) {
      validation.addError('Use lowercase letters, digits and dashes.');
    }
    if (!value.startsWith(prefix)) {
      validation.addError(`The name has to start with ${prefix}`);
    }
  },
});

export const serviceNameFieldModule = createFrontendModule({
  pluginId: 'scaffolder',
  extensions: [
    FormFieldBlueprint.make({
      name: 'service-name',
      params: {
        // The field is loaded when the scaffolder shows a form.
        field: async () => serviceNameField,
      },
    }),
  ],
});
