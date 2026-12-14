import type { ScaffolderFormDecorator } from '@backstage/plugin-scaffolder-react/alpha';

/** What the page shows about a form decorator. */
export interface FormDecoratorInfo {
  /** The ID that a template writes under `formDecorators`. */
  id: string;
  /** The names of the values that a template passes as `input`. */
  input: string[];
  /** The IDs of the utility APIs that the decorator asks for. */
  apis: string[];
}

/** The parts of the object behind a `ScaffolderFormDecorator` that the page reads. */
interface FormDecoratorInternals {
  schema?: { input?: { [name: string]: unknown } };
  deps?: { [name: string]: { id: string } };
}

/**
 * The type `ScaffolderFormDecorator` has the ID of a decorator, the rest is opaque. The
 * object behind it is what `createScaffolderFormDecorator` got. The scaffolder reads it with
 * an internal helper. This function reads it to show it, a plugin should not depend on
 * these properties.
 */
export function describeFormDecorator(decorator: ScaffolderFormDecorator): FormDecoratorInfo {
  const { schema, deps } = decorator as unknown as FormDecoratorInternals;
  return {
    id: decorator.id,
    input: Object.keys(schema?.input ?? {}),
    apis: Object.values(deps ?? {}).map((apiRef) => apiRef.id),
  };
}
