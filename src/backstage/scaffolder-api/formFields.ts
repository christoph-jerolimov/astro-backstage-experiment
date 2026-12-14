import type { TemplateParameterSchema } from '@backstage/plugin-scaffolder-common';
import type { JsonObject } from '@backstage/types';

export interface FormField {
  name: string;
  title: string;
  /** The title of the step of the form that has the field. */
  step: string;
  required: boolean;
  defaultValue: string;
}

/**
 * The text fields of a template, from the answer of `getTemplateParameterSchema`. Every step
 * has a JSON schema, the form of the scaffolder plugin renders it with field extensions.
 * This covers what the page of this app needs: properties of the type `string`.
 */
export function formFields({ steps }: TemplateParameterSchema): FormField[] {
  return steps.flatMap(({ title: step, schema }) => {
    const required = Array.isArray(schema.required) ? schema.required : [];
    const properties = (schema.properties ?? {}) as { [name: string]: JsonObject };
    return Object.entries(properties)
      .filter(([, property]) => property.type === 'string')
      .map(([name, property]) => ({
        name,
        title: String(property.title ?? name),
        step,
        required: required.includes(name),
        defaultValue: String(property.default ?? ''),
      }));
  });
}
