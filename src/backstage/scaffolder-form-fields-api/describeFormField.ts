import type { FormField } from '@backstage/plugin-scaffolder-react/alpha';

/** What the page shows about a form field. */
export interface FormFieldInfo {
  /** The name that a template writes in `ui:field`. */
  name: string;
  /** The JSON schema type of the value, when the field has a schema. */
  valueType?: string;
  /** The options that a template can set with `ui:options`. */
  options: string[];
  hasValidation: boolean;
}

/** The parts of the object behind a `FormField` that the page reads. */
interface FormFieldInternals {
  name: string;
  validation?: unknown;
  schema?: {
    schema: {
      returnValue: { type?: string | string[] };
      uiOptions?: { properties?: object };
    };
  };
}

/**
 * The type `FormField` is opaque, it only has a `$$type`. The object behind it is what
 * `createFormField` got. The scaffolder reads it with an internal helper. This function
 * reads it to show it, a plugin should not depend on these properties.
 */
export function describeFormField(field: FormField): FormFieldInfo {
  const { name, validation, schema } = field as unknown as FormFieldInternals;
  const type = schema?.schema.returnValue.type;
  return {
    name,
    valueType: Array.isArray(type) ? type.join(' or ') : type,
    options: Object.keys(schema?.schema.uiOptions?.properties ?? {}),
    hasValidation: validation !== undefined,
  };
}
