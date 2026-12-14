import { makeFieldSchema } from '@backstage/plugin-scaffolder-react';
import { createFormField } from '@backstage/plugin-scaffolder-react/alpha';
import { describe, expect, it } from 'vitest';
import { describeFormField } from './describeFormField';

describe('describeFormField', () => {
  it('reads the name, the schema and the validation of a field', () => {
    const field = createFormField({
      name: 'ServiceName',
      component: () => null,
      schema: makeFieldSchema({
        output: (z) => z.string(),
        uiOptions: (z) => z.object({ prefix: z.string().optional() }),
      }),
      validation: () => {},
    });

    // This is all that the type of a field has.
    expect(field.$$type).toBe('@backstage/scaffolder/FormField');
    expect(describeFormField(field)).toEqual({
      name: 'ServiceName',
      valueType: 'string',
      options: ['prefix'],
      hasValidation: true,
    });
  });

  it('describes a field without a schema and a validation', () => {
    const field = createFormField({ name: 'Plain', component: () => null });

    expect(describeFormField(field)).toEqual({
      name: 'Plain',
      valueType: undefined,
      options: [],
      hasValidation: false,
    });
  });
});
