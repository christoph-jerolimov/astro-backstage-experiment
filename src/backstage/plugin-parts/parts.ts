import type { JsonValue } from '@backstage/types';

export interface PluginPart {
  /** The ID of the extension in the app. */
  id: string;
  /** The blueprint that the extension is made with. */
  blueprint: string;
  /** What a user sees of it. */
  shows: string;
  /** False for a part that the others need: the panel does not offer to turn it off. */
  optional: boolean;
}

/** The extensions of the releases plugin, in the order of the panel. */
export const parts: PluginPart[] = [
  {
    id: 'page:releases',
    blueprint: 'PageBlueprint',
    shows: 'A page, and its item in the navigation',
    optional: true,
  },
  {
    id: 'entity-card:releases/latest',
    blueprint: 'EntityCardBlueprint',
    shows: 'A card on the overview of a component',
    optional: true,
  },
  {
    id: 'entity-content:releases/history',
    blueprint: 'EntityContentBlueprint',
    shows: 'A tab on the page of a component',
    optional: true,
  },
  {
    id: 'app-root-element:releases/freeze',
    blueprint: 'AppRootElementBlueprint',
    shows: 'A banner on every page',
    optional: true,
  },
  {
    id: 'api:releases',
    blueprint: 'ApiBlueprint',
    shows: 'Nothing: the data for the other four',
    optional: false,
  },
];

/**
 * The entries of `app.extensions` that turn the given extensions off. All extensions of the
 * plugin are on by default, so an app without these entries has all of them.
 */
export function disabledExtensions(disabled: ReadonlySet<string>): JsonValue[] {
  return parts
    .filter((part) => part.optional && disabled.has(part.id))
    .map((part) => ({ [part.id]: false }));
}
