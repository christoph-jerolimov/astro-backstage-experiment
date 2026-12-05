import type { JsonValue } from '@backstage/types';

/**
 * Entries for `app.extensions` that turn off the parts of the scaffolder plugin that have
 * nothing to show without a backend: the list of actions, the editor for templates and the
 * list of templating extensions. The forms use Backstage UI, as the rest of these apps.
 */
export const smallScaffolder: JsonValue[] = [
  { 'sub-page:scaffolder/actions': false },
  { 'sub-page:scaffolder/editor': false },
  { 'sub-page:scaffolder/templating-extensions': false },
  { 'sub-page:scaffolder/templates': { config: { enableBackstageUi: true } } },
];

/** The paths of pages of the scaffolder plugin, to start an app there. */
export const scaffolderPaths = {
  templates: '/create/templates',
  template: (name: string) => `/create/templates/default/${name}`,
};
