export interface EventDefinition {
  name: string;
  description: string;
}

/**
 * Reads the definition of an API of the type `events`: one event in a line, as
 * `name: description`. Empty lines and comments are skipped, a line without a colon is an
 * event without a description.
 */
export function parseEvents(definition: string): EventDefinition[] {
  return definition
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line !== '' && !line.startsWith('#'))
    .map((line) => {
      const colon = line.indexOf(':');
      return colon === -1
        ? { name: line, description: '' }
        : { name: line.slice(0, colon).trim(), description: line.slice(colon + 1).trim() };
    });
}
